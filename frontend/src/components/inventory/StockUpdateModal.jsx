import { useRef, useState } from "react";
import {
  X,
  PackagePlus,
  LoaderCircle,
  ArrowRight,
  TriangleAlert,
} from "lucide-react";
import toast from "react-hot-toast";

import { updateStock } from "../../services/inventoryService";

import {
  formatCurrency,
  formatQuantity,
  formatEnumLabel,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import "../../styles/inventory.css";

const MOVEMENT_TYPES = [
  {
    value: "PURCHASE",
    label: "Purchase / Restock",
    description: "Add newly purchased products to inventory.",
  },
  {
    value: "ADJUSTMENT",
    label: "Stock adjustment",
    description: "Set the actual available stock quantity.",
  },
  {
    value: "DAMAGED",
    label: "Damaged stock",
    description: "Remove damaged products from available stock.",
  },
  {
    value: "EXPIRED",
    label: "Expired stock",
    description: "Remove expired products from available stock.",
  },
  {
    value: "SUPPLIER_RETURN",
    label: "Supplier return",
    description: "Remove products returned to the supplier.",
  },
];

export default function StockUpdateModal({
  shopId,
  products = [],
  selectedProduct,
  onClose,
  onSuccess,
}) {
  const [productId, setProductId] = useState(
    String(selectedProduct?.id || "")
  );

  const [movementType, setMovementType] =
    useState("PURCHASE");

  const [quantity, setQuantity] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [reason, setReason] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);

  const submitLock = useRef(false);

  const product = products.find(
    (item) => String(item.id) === productId
  );

  const currentStock = Number(product?.stockQuantity || 0);
  const enteredQuantity = Number(quantity) || 0;

  const movement = MOVEMENT_TYPES.find(
    (item) => item.value === movementType
  );

  let updatedStock = currentStock;

  if (movementType === "PURCHASE") {
    updatedStock = currentStock + enteredQuantity;
  } else if (movementType === "ADJUSTMENT") {
    updatedStock = enteredQuantity;
  } else {
    updatedStock = currentStock - enteredQuantity;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitLock.current || uncertain) return;

    setError("");

    if (!shopId || !product) {
      setError("Please select a valid product.");
      return;
    }

    if (
      !/^\d+(\.\d{1,3})?$/.test(quantity) ||
      !Number.isFinite(enteredQuantity) ||
      enteredQuantity <= 0
    ) {
      setError(
        "Enter a positive quantity with a maximum of 3 decimal places."
      );
      return;
    }

    if (updatedStock < 0) {
      setError("Stock cannot become negative.");
      return;
    }

    if (
      movementType === "ADJUSTMENT" &&
      enteredQuantity === currentStock
    ) {
      setError("The corrected stock is already the current stock.");
      return;
    }

    if (
      movementType === "PURCHASE" &&
      purchasePrice !== "" &&
      (
        !/^\d+(\.\d{1,2})?$/.test(purchasePrice) ||
        !Number.isFinite(Number(purchasePrice)) ||
        Number(purchasePrice) < 0
      )
    ) {
      setError("Enter a valid purchase price.");
      return;
    }

    if (
      movementType !== "PURCHASE" &&
      !reason.trim()
    ) {
      setError("Please provide a reason for this stock update.");
      return;
    }

    const payload = {
      productId: Number(productId),
      movementType,
      quantity: enteredQuantity,

      purchasePrice:
        movementType === "PURCHASE" &&
        purchasePrice !== ""
          ? Number(purchasePrice)
          : null,

      referenceNumber: referenceNumber.trim() || null,
      reason: reason.trim() || null,
      voiceGenerated: false,
    };

    submitLock.current = true;
    setSaving(true);

    try {
      const result = await updateStock(shopId, payload);

      toast.success("Stock updated successfully.");

      onSuccess?.(result);
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update stock.")
      );

      const status = err.response?.status;

      if (!status || status >= 500) {
        setUncertain(true);
      }
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      className="kv-inv-overlay"
      onClick={() => !saving && onClose()}
    >
      <section
        className="kv-inv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-update-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="kv-inv-panel-header">
          <div className="kv-inv-modal-icon">
            <PackagePlus size={25} />
          </div>

          <button
            type="button"
            className="kv-inv-icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close stock update"
          >
            <X size={20} />
          </button>
        </div>

        <div>
          <h2 id="stock-update-title">Update stock</h2>

          <p className="kv-inv-muted">
            Record stock changes and maintain accurate inventory.
          </p>
        </div>

        <form
          className="kv-inv-form"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="kv-inv-error" role="alert">
              <TriangleAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <label className="kv-inv-field">
            Product

            <select
              value={productId}
              disabled={saving || uncertain}
              onChange={(event) => {
                setProductId(event.target.value);
                setQuantity("");
                setPurchasePrice("");
                setError("");
              }}
              required
            >
              <option value="">Select a product</option>

              {products.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                  {item.brand ? ` - ${item.brand}` : ""}
                  {" ("}
                  {formatQuantity(
                    item.stockQuantity,
                    item.unit
                  )}
                  {")"}
                </option>
              ))}
            </select>
          </label>

          <label className="kv-inv-field">
            Stock movement type

            <select
              value={movementType}
              disabled={saving || uncertain}
              onChange={(event) => {
                setMovementType(event.target.value);
                setQuantity("");
                setError("");
              }}
            >
              {MOVEMENT_TYPES.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>

            <small>{movement?.description}</small>
          </label>

          {product && (
            <div className="kv-inv-stock-preview">
              <div>
                <span>Current stock</span>

                <strong>
                  {formatQuantity(
                    currentStock,
                    product.unit
                  )}
                </strong>
              </div>

              <ArrowRight size={22} />

              <div>
                <span>Expected stock</span>

                <strong
                  className={
                    updatedStock < 0
                      ? "kv-inv-negative"
                      : ""
                  }
                >
                  {formatQuantity(
                    updatedStock,
                    product.unit
                  )}
                </strong>
              </div>
            </div>
          )}

          <label className="kv-inv-field">
            {movementType === "ADJUSTMENT"
              ? "Corrected total quantity"
              : "Quantity"}

            {product
              ? ` (${formatEnumLabel(product.unit)})`
              : ""}

            <input
              type="number"
              min="0.001"
              step="0.001"
              value={quantity}
              disabled={saving || uncertain}
              onChange={(event) =>
                setQuantity(event.target.value)
              }
              placeholder="Enter quantity"
              required
            />
          </label>

          {movementType === "PURCHASE" && (
            <label className="kv-inv-field">
              Purchase price per unit (optional)

              <input
                type="number"
                min="0"
                step="0.01"
                value={purchasePrice}
                disabled={saving || uncertain}
                onChange={(event) =>
                  setPurchasePrice(event.target.value)
                }
                placeholder={
                  product
                    ? String(product.purchasePrice)
                    : "Enter purchase price"
                }
              />

              {product && (
                <small>
                  Current purchase price:{" "}
                  {formatCurrency(product.purchasePrice)}
                </small>
              )}
            </label>
          )}

          <label className="kv-inv-field">
            Reference number (optional)

            <input
              value={referenceNumber}
              maxLength={255}
              disabled={saving || uncertain}
              onChange={(event) =>
                setReferenceNumber(event.target.value)
              }
              placeholder="Supplier invoice or reference"
            />
          </label>

          <label className="kv-inv-field">
            Reason / Notes
            {movementType === "PURCHASE"
              ? " (optional)"
              : ""}

            <textarea
              rows={3}
              value={reason}
              maxLength={255}
              disabled={saving || uncertain}
              required={movementType !== "PURCHASE"}
              onChange={(event) =>
                setReason(event.target.value)
              }
              placeholder="Enter stock update details..."
            />
          </label>

          {uncertain && (
            <div className="kv-inv-warning">
              The request may have reached the server.
              Close this dialog and check stock movement
              history before submitting another update.
            </div>
          )}

          <div className="kv-inv-modal-actions">
            <button
              type="button"
              className="kv-inv-button kv-inv-button--secondary"
              disabled={saving}
              onClick={() => {
                if (uncertain) onSuccess?.();
                onClose();
              }}
            >
              {uncertain ? "Close and refresh" : "Cancel"}
            </button>

            <button
              type="submit"
              className="kv-inv-button"
              disabled={
                saving ||
                uncertain ||
                !product ||
                updatedStock < 0
              }
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="kv-inv-spin"
                />
              ) : (
                <PackagePlus size={18} />
              )}

              {saving ? "Updating..." : "Update stock"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}