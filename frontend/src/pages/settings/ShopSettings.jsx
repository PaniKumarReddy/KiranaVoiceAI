import { useEffect, useRef, useState } from "react";

import {
  Store,
  Plus,
  Save,
  MapPin,
  Phone,
  CheckCircle2,
  Building2,
  RefreshCw,
  Power,
  ArrowRight,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";

import useShop from "../../hooks/useShop";
import useToast from "../../hooks/useToast";

import {
  validateRequired,
  validatePhone,
  validateMaxLength,
  hasValidationErrors,
  isValidPincode,
} from "../../utils/validators";

import "../../styles/settings.css";

const EMPTY_FORM = {
  shopName: "",
  phoneNumber: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  gstNumber: "",
};

function getForm(shop) {
  return Object.fromEntries(
    Object.keys(EMPTY_FORM).map((key) => [
      key,
      shop?.[key] ?? "",
    ])
  );
}

export default function ShopSettings() {
  const {
    shops,
    activeShops,
    selectedShop,
    shopId,
    loading,
    selectShop,
    createShop,
    updateShop,
    deactivateShop,
    refreshShops,
  } = useShop();

  const toast = useToast();

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(
    getForm(selectedShop)
  );

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deactivateOpen, setDeactivateOpen] =
    useState(false);

  const lock = useRef(false);

  useEffect(() => {
    setForm(
      creating
        ? { ...EMPTY_FORM }
        : getForm(selectedShop)
    );

    setErrors({});
  }, [selectedShop, creating]);

  const changeField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const validate = () => {
    const nextErrors = {
      shopName:
        validateRequired(form.shopName, "Shop name") ||
        validateMaxLength(form.shopName, 150, "Shop name"),

      phoneNumber: validatePhone(
        form.phoneNumber,
        false
      ),

      address: validateMaxLength(
        form.address,
        255,
        "Address"
      ),

      city: validateMaxLength(
        form.city,
        100,
        "City"
      ),

      state: validateMaxLength(
        form.state,
        100,
        "State"
      ),

      pincode:
        form.pincode.trim() &&
        !isValidPincode(form.pincode.trim())
          ? "Enter a valid six-digit pincode."
          : "",

      gstNumber: validateMaxLength(
        form.gstNumber,
        15,
        "GST number"
      ),
    };

    setErrors(nextErrors);

    return !hasValidationErrors(nextErrors);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (lock.current || !validate()) return;

    if (!creating && !shopId) {
      toast.error("Please select a shop.");
      return;
    }

    lock.current = true;
    setSaving(true);

    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        value.trim() || null,
      ])
    );

    payload.gstNumber =
      payload.gstNumber?.toUpperCase() || null;

    try {
      if (creating) {
        const created = await createShop(payload);

        if (created?.id) {
          selectShop(created.id);
        }

        setCreating(false);
        toast.success("Shop created successfully.");
      } else {
        await updateShop(shopId, payload);
        toast.success("Shop information updated.");
      }
    } catch (error) {
      toast.showApiError(
        error,
        "Unable to save shop information."
      );
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (lock.current || !shopId) return;

    if (activeShops.length <= 1) {
      toast.error(
        "Keep at least one active shop."
      );
      return;
    }

    lock.current = true;
    setSaving(true);

    try {
      await deactivateShop(shopId);
      setDeactivateOpen(false);

      toast.success(
        "Shop deactivated successfully."
      );
    } catch (error) {
      toast.showApiError(
        error,
        "Unable to deactivate shop."
      );
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="kv-settings-page">
      <PageHeader
        eyebrow="BUSINESS SETTINGS"
        title="Shop settings"
        description="Manage your business information and shop workspaces."
        actions={
          <Button
            icon={Plus}
            disabled={saving}
            onClick={() => setCreating(true)}
          >
            Add new shop
          </Button>
        }
      />

      {selectedShop && (
        <section className="kv-settings-hero">
          <div className="kv-settings-hero-icon">
            <Store size={32} />
          </div>

          <div className="kv-settings-hero-content">
            <span>CURRENT WORKSPACE</span>

            <h2>{selectedShop.shopName}</h2>

            <p>
              <MapPin size={16} />

              {[
                selectedShop.city,
                selectedShop.state,
              ]
                .filter(Boolean)
                .join(", ") || "Location not configured"}
            </p>
          </div>

          <div className="kv-settings-hero-status">
            <CheckCircle2 size={17} />
            Active shop
          </div>
        </section>
      )}

      <div className="kv-settings-grid">
        <section className="kv-settings-card">
          <div className="kv-settings-card-heading">
            <div>
              <h2>
                {creating
                  ? "Create a new shop"
                  : "Business information"}
              </h2>

              <p>
                Keep your business details accurate.
              </p>
            </div>

            <Building2 size={24} />
          </div>

          {!selectedShop && !creating ? (
            <div className="kv-settings-empty">
              <Store size={32} />

              <h3>No active shop selected</h3>

              <p>
                Create a shop to start managing
                your business.
              </p>

              <Button
                icon={Plus}
                onClick={() => setCreating(true)}
              >
                Create shop
              </Button>
            </div>
          ) : (
            <form
              className="kv-settings-form"
              onSubmit={handleSubmit}
            >
              <div className="kv-settings-form-grid">
                <FormInput
                  label="Shop name"
                  name="shopName"
                  value={form.shopName}
                  onChange={changeField}
                  error={errors.shopName}
                  required
                  maxLength={150}
                  disabled={saving}
                  placeholder="Enter shop name"
                />

                <FormInput
                  label="Phone number"
                  name="phoneNumber"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={changeField}
                  error={errors.phoneNumber}
                  icon={Phone}
                  maxLength={10}
                  disabled={saving}
                  placeholder="10-digit mobile number"
                />

                <div className="kv-settings-full">
                  <label className="kv-settings-field">
                    <span>Shop address</span>

                    <textarea
                      name="address"
                      rows={3}
                      value={form.address}
                      onChange={changeField}
                      maxLength={255}
                      disabled={saving}
                      placeholder="Street, building and area"
                    />

                    {errors.address && (
                      <small className="kv-settings-error">
                        {errors.address}
                      </small>
                    )}
                  </label>
                </div>

                <FormInput
                  label="City"
                  name="city"
                  value={form.city}
                  onChange={changeField}
                  error={errors.city}
                  maxLength={100}
                  disabled={saving}
                  placeholder="Enter city"
                />

                <FormInput
                  label="State"
                  name="state"
                  value={form.state}
                  onChange={changeField}
                  error={errors.state}
                  maxLength={100}
                  disabled={saving}
                  placeholder="Enter state"
                />

                <FormInput
                  label="Pincode"
                  name="pincode"
                  value={form.pincode}
                  onChange={changeField}
                  error={errors.pincode}
                  inputMode="numeric"
                  maxLength={6}
                  disabled={saving}
                  placeholder="560001"
                />

                <FormInput
                  label="GST number (optional)"
                  name="gstNumber"
                  value={form.gstNumber}
                  onChange={changeField}
                  error={errors.gstNumber}
                  maxLength={15}
                  disabled={saving}
                  placeholder="Enter GSTIN"
                />
              </div>

              <div className="kv-settings-form-footer">
                <Button
                  variant="outline"
                  disabled={saving}
                  onClick={() => {
                    setCreating(false);
                    setForm(getForm(selectedShop));
                    setErrors({});
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  icon={creating ? Plus : Save}
                  loading={saving}
                >
                  {creating
                    ? "Create shop"
                    : "Save changes"}
                </Button>
              </div>
            </form>
          )}
        </section>

        <div className="kv-settings-side">
          <section className="kv-settings-card">
            <div className="kv-settings-card-heading">
              <div>
                <h2>Your shops</h2>

                <p>
                  {activeShops.length} active shop(s)
                </p>
              </div>

              <button
                type="button"
                className="kv-settings-icon-button"
                aria-label="Refresh shops"
                disabled={loading || saving}
                onClick={() => {
                  Promise.resolve(refreshShops())
                    .catch((error) =>
                      toast.showApiError(error)
                    );
                }}
              >
                <RefreshCw size={18} />
              </button>
            </div>

            <div className="kv-settings-shop-list">
              {(shops || []).map((shop) => (
                <button
                  type="button"
                  key={shop.id}
                  disabled={!shop.active || saving}
                  className={`kv-settings-shop-item ${
                    shop.id === shopId
                      ? "is-selected"
                      : ""
                  }`}
                  onClick={() => {
                    setCreating(false);
                    selectShop(shop.id);
                  }}
                >
                  <span className="kv-settings-shop-icon">
                    <Store size={21} />
                  </span>

                  <span className="kv-settings-shop-text">
                    <strong>{shop.shopName}</strong>

                    <small>
                      {!shop.active
                        ? "Inactive"
                        : shop.id === shopId
                        ? "Current shop"
                        : shop.city || "Switch workspace"}
                    </small>
                  </span>

                  {shop.id === shopId ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              icon={Plus}
              fullWidth
              disabled={saving}
              onClick={() => setCreating(true)}
            >
              Add another shop
            </Button>
          </section>

          {selectedShop && !creating && (
            <section className="kv-settings-card kv-settings-danger">
              <div className="kv-settings-card-heading">
                <div>
                  <h2>Deactivate shop</h2>

                  <p>
                    Stop using this business workspace.
                  </p>
                </div>

                <Power size={22} />
              </div>

              <p>
                Existing business records are retained.
                An inactive shop cannot be used for
                normal business operations.
              </p>

              <Button
                variant="danger"
                icon={Power}
                fullWidth
                disabled={
                  saving ||
                  activeShops.length <= 1
                }
                onClick={() => setDeactivateOpen(true)}
              >
                Deactivate shop
              </Button>

              {activeShops.length <= 1 && (
                <small>
                  At least one active shop must remain.
                </small>
              )}
            </section>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deactivateOpen}
        title="Deactivate this shop?"
        message={`Are you sure you want to deactivate ${
          selectedShop?.shopName || "this shop"
        }? Existing records will be retained.`}
        confirmText="Deactivate shop"
        cancelText="Keep shop"
        variant="danger"
        loading={saving}
        onConfirm={handleDeactivate}
        onCancel={() => {
          if (!saving) setDeactivateOpen(false);
        }}
      />
    </div>
  );
}