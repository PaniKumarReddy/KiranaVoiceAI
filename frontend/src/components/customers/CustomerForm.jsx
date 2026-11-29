import { useState } from "react";

import {
  X,
  Save,
  LoaderCircle,
} from "lucide-react";

import {
  validatePhone,
  validateEmail,
} from "../../utils/validators";

import {
  getErrorMessage,
} from "../../utils/helpers";

export default function CustomerForm({
  customer = null,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState({
    name: customer?.name ?? "",
    phoneNumber: customer?.phoneNumber ?? "",
    email: customer?.email ?? "",
    address: customer?.address ?? "",
    notes: customer?.notes ?? "",
    active: customer?.active ?? true,
  });

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  const change = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Customer name is required.";
    }

    if (form.phoneNumber.trim()) {
      const phoneError = validatePhone(
        form.phoneNumber.trim()
      );

      if (phoneError) {
        nextErrors.phoneNumber = phoneError;
      }
    }

    if (form.email.trim()) {
      const emailError = validateEmail(
        form.email.trim()
      );

      if (emailError) {
        nextErrors.email = emailError;
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();

    if (saving || !validate()) return;

    setSaving(true);
    setError("");

    try {
      await onSave({
        name: form.name.trim(),
        phoneNumber: form.phoneNumber.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
        notes: form.notes.trim() || null,
        active: form.active,
      });
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to save customer."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kv-catalog-overlay">
      <section
        className="kv-catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-form-title"
      >
        <div className="kv-catalog-modal__header">
          <div>
            <h2 id="customer-form-title">
              {customer
                ? "Edit customer"
                : "Add new customer"}
            </h2>

            <p>
              Manage customer information and contact details.
            </p>
          </div>

          <button
            type="button"
            className="kv-catalog-icon"
            disabled={saving}
            onClick={onClose}
            aria-label="Close customer form"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="kv-catalog-modal__body">
            {error && (
              <div
                className="kv-catalog-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <h3 className="kv-catalog-form-heading">
              Personal information
            </h3>

            <label className="kv-catalog-field">
              Customer name *

              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Enter customer name"
                maxLength={150}
                required
                autoFocus
              />

              {errors.name && (
                <small className="text-error">
                  {errors.name}
                </small>
              )}
            </label>

            <div className="kv-catalog-form-grid">
              <label className="kv-catalog-field">
                Mobile number

                <div className="kv-customer-phone">
                  <span>+91</span>

                  <input
                    type="tel"
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={change}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    inputMode="numeric"
                  />
                </div>

                {errors.phoneNumber && (
                  <small className="text-error">
                    {errors.phoneNumber}
                  </small>
                )}
              </label>

              <label className="kv-catalog-field">
                Email address

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  placeholder="Enter email address"
                  maxLength={255}
                />

                {errors.email && (
                  <small className="text-error">
                    {errors.email}
                  </small>
                )}
              </label>
            </div>

            <h3 className="kv-catalog-form-heading">
              Additional information
            </h3>

            <label className="kv-catalog-field">
              Address

              <textarea
                name="address"
                value={form.address}
                onChange={change}
                placeholder="Enter customer address"
                maxLength={255}
                rows={3}
              />
            </label>

            <label className="kv-catalog-field">
              Notes

              <textarea
                name="notes"
                value={form.notes}
                onChange={change}
                placeholder="Add any useful customer notes"
                maxLength={255}
                rows={3}
              />
            </label>

            <label className="kv-catalog-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={change}
              />

              Active customer
            </label>

            <div className="kv-catalog-info">
              <p>
                Customer name is mandatory. Mobile number,
                email and address are optional.
              </p>
            </div>
          </div>

          <div className="kv-catalog-modal__footer">
            <button
              type="button"
              className="kv-catalog-button kv-catalog-button--secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="kv-catalog-button"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle
                  size={17}
                  className="kv-catalog-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : customer
                  ? "Update customer"
                  : "Save customer"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}