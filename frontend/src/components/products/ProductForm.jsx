import { useState } from "react";
import { X, Save, LoaderCircle } from "lucide-react";

import {
  PRODUCT_UNIT_LABELS,
} from "../../constants/enums";

import {
  formatCurrency,
  formatPercentage,
} from "../../utils/formatters";

import {
  isValidMoney,
  isValidQuantity,
} from "../../utils/validators";

import {
  getErrorMessage,
} from "../../utils/helpers";

export default function ProductForm({
  product = null,
  categories = [],
  onSave,
  onClose,
}) {
  const editing = Boolean(product);

  const [form, setForm] = useState({
    name: product?.name ?? "",
    brand: product?.brand ?? "",
    categoryId: product?.categoryId ?? "",
    barcode: product?.barcode ?? "",
    description: product?.description ?? "",
    purchasePrice: product?.purchasePrice ?? "",
    sellingPrice: product?.sellingPrice ?? "",
    stockQuantity: product?.stockQuantity ?? 0,
    lowStockThreshold: product?.lowStockThreshold ?? 5,
    unit: product?.unit ?? "PIECE",
    active: product?.active ?? true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const change = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const purchasePrice = Number(form.purchasePrice) || 0;
  const sellingPrice = Number(form.sellingPrice) || 0;

  const profit = sellingPrice - purchasePrice;

  const margin =
    sellingPrice > 0
      ? (profit / sellingPrice) * 100
      : 0;

  const submit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (
      form.purchasePrice === "" ||
      !isValidMoney(form.purchasePrice) ||
      purchasePrice < 0
    ) {
      setError("Enter a valid purchase price.");
      return;
    }

    if (
      form.sellingPrice === "" ||
      !isValidMoney(form.sellingPrice) ||
      sellingPrice <= 0
    ) {
      setError("Selling price must be greater than zero.");
      return;
    }

    const stock = Number(form.stockQuantity);
    const threshold = Number(form.lowStockThreshold);

    if (
      form.stockQuantity === "" ||
      stock < 0 ||
      (stock !== 0 && !isValidQuantity(stock))
    ) {
      setError("Enter a valid stock quantity.");
      return;
    }

    if (
      form.lowStockThreshold === "" ||
      threshold < 0 ||
      (threshold !== 0 && !isValidQuantity(threshold))
    ) {
      setError("Enter a valid low-stock threshold.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      brand: form.brand.trim() || null,
      barcode: form.barcode.trim() || null,
      description: form.description.trim() || null,
      categoryId: form.categoryId
        ? Number(form.categoryId)
        : null,
      purchasePrice,
      sellingPrice,
      stockQuantity: stock,
      lowStockThreshold: threshold,
    };

    setSaving(true);
    setError("");

    try {
      await onSave(payload);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to save product."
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
        aria-labelledby="product-form-title"
      >
        <div className="kv-catalog-modal__header">
          <div>
            <h2 id="product-form-title">
              {editing ? "Edit product" : "Add new product"}
            </h2>

            <p>
              Manage product information, pricing and inventory.
            </p>
          </div>

          <button
            type="button"
            className="kv-catalog-icon"
            onClick={onClose}
            disabled={saving}
            aria-label="Close product form"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="kv-catalog-modal__body">
            {error && (
              <div className="kv-catalog-error" role="alert">
                {error}
              </div>
            )}

            <h3 className="kv-catalog-form-heading">
              Basic information
            </h3>

            <div className="kv-catalog-form-grid">
              <label className="kv-catalog-field">
                Product name *

                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  maxLength={150}
                  placeholder="e.g. Rice"
                  required
                  autoFocus
                />
              </label>

              <label className="kv-catalog-field">
                Brand

                <input
                  name="brand"
                  value={form.brand}
                  onChange={change}
                  maxLength={100}
                  placeholder="Enter brand name"
                />
              </label>

              <label className="kv-catalog-field">
                Category

                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={change}
                >
                  <option value="">No category</option>

                  {categories
                    .filter(
                      (category) =>
                        category.active ||
                        category.id === product?.categoryId
                    )
                    .map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                        {!category.active ? " (Inactive)" : ""}
                      </option>
                    ))}
                </select>
              </label>

              <label className="kv-catalog-field">
                Barcode

                <input
                  name="barcode"
                  value={form.barcode}
                  onChange={change}
                  maxLength={100}
                  placeholder="Enter product barcode"
                />
              </label>
            </div>

            <h3 className="kv-catalog-form-heading">
              Pricing information
            </h3>

            <div className="kv-catalog-form-grid">
              <label className="kv-catalog-field">
                Purchase price (₹) *

                <input
                  type="number"
                  name="purchasePrice"
                  value={form.purchasePrice}
                  onChange={change}
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label className="kv-catalog-field">
                Selling price (₹) *

                <input
                  type="number"
                  name="sellingPrice"
                  value={form.sellingPrice}
                  onChange={change}
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
            </div>

            <div className="kv-catalog-profit">
              <div>
                <span>Profit per unit</span>

                <strong
                  className={
                    profit < 0 ? "text-error" : "text-success"
                  }
                >
                  {formatCurrency(profit)}
                </strong>
              </div>

              <div>
                <span>Profit margin</span>

                <strong
                  className={
                    margin < 0 ? "text-error" : "text-success"
                  }
                >
                  {formatPercentage(margin)}
                </strong>
              </div>
            </div>

            {sellingPrice > 0 && profit < 0 && (
              <p className="kv-catalog-warning">
                Selling price is below purchase price.
                This product will generate a loss per unit.
              </p>
            )}

            <h3 className="kv-catalog-form-heading">
              Inventory information
            </h3>

            <div className="kv-catalog-form-grid kv-catalog-form-grid--three">
              <label className="kv-catalog-field">
                Measurement unit *

                <select
                  name="unit"
                  value={form.unit}
                  onChange={change}
                  disabled={editing}
                  required
                >
                  {Object.entries(PRODUCT_UNIT_LABELS).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label className="kv-catalog-field">
                {editing ? "Current stock" : "Initial stock"}

                <input
                  type="number"
                  name="stockQuantity"
                  value={form.stockQuantity}
                  onChange={change}
                  min="0"
                  step="0.001"
                  disabled={editing}
                  required
                />
              </label>

              <label className="kv-catalog-field">
                Low-stock threshold

                <input
                  type="number"
                  name="lowStockThreshold"
                  value={form.lowStockThreshold}
                  onChange={change}
                  min="0"
                  step="0.001"
                  required
                />
              </label>
            </div>

            {editing && (
              <p className="kv-catalog-hint">
                Stock changes must be performed through the
                Inventory module to maintain movement history.
                The measurement unit is locked during editing.
              </p>
            )}

            <label className="kv-catalog-field">
              Description

              <textarea
                name="description"
                value={form.description}
                onChange={change}
                maxLength={255}
                rows={3}
                placeholder="Enter product description"
              />
            </label>

            <label className="kv-catalog-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={change}
              />

              Active product
            </label>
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
                : editing
                  ? "Update product"
                  : "Save product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}