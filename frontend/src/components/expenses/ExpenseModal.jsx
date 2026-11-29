import { useRef, useState } from "react";

import {
  X,
  Receipt,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  createExpense,
  updateExpense,
} from "../../services/expenseService";

import {
  EXPENSE_CATEGORY_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../constants/enums";

import { formatApiDate } from "../../utils/formatters";

import {
  generateRequestId,
  getErrorMessage,
} from "../../utils/helpers";

import "../../styles/expenses.css";

const PAYMENT_METHODS = [
  "CASH",
  "UPI",
  "CARD",
  "BANK_TRANSFER",
  "MIXED",
];

export default function ExpenseModal({
  shopId,
  expense = null,
  onClose,
  onSuccess,
}) {
  const editing = Boolean(expense?.id);

  const [form, setForm] = useState({
    title: expense?.title || "",
    category: expense?.category || "OTHER",
    amount: String(expense?.amount ?? ""),
    paymentMethod: expense?.paymentMethod || "CASH",
    expenseDate: expense?.expenseDate || formatApiDate(),
    description: expense?.description || "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);

  const submitLock = useRef(false);

  const requestId = useRef(
    expense?.requestId || generateRequestId()
  );

  const changeField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitLock.current || uncertain) return;

    setError("");

    if (!shopId) {
      setError("Please select an active shop.");
      return;
    }

    if (
      !form.title.trim() ||
      form.title.trim().length > 150
    ) {
      setError("Enter a valid expense title.");
      return;
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(form.amount) ||
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0 ||
      Number(form.amount) >= 10000000000000
    ) {
      setError(
        "Enter a positive amount with up to two decimal places."
      );
      return;
    }

    if (!EXPENSE_CATEGORY_LABELS[form.category]) {
      setError("Select a valid expense category.");
      return;
    }

    if (
      !form.expenseDate ||
      form.expenseDate > formatApiDate()
    ) {
      setError("Expense date cannot be in the future.");
      return;
    }

    const payload = {
      requestId: requestId.current,
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      paymentMethod: form.paymentMethod || null,
      expenseDate: form.expenseDate,
      description: form.description.trim() || null,
      voiceGenerated: expense?.voiceGenerated || false,
    };

    submitLock.current = true;
    setSaving(true);

    try {
      const result = editing
        ? await updateExpense(
            shopId,
            expense.id,
            payload
          )
        : await createExpense(shopId, payload);

      toast.success(
        editing
          ? "Expense updated successfully."
          : "Expense added successfully."
      );

      onSuccess?.(result);
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save expense."
        )
      );

      if (
        !err.response ||
        err.response.status >= 500
      ) {
        setUncertain(true);
      }
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      className="kv-exp-overlay"
      onClick={() => {
        if (!saving && !uncertain) onClose();
      }}
    >
      <section
        className="kv-exp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="kv-exp-panel-header">
          <div className="kv-exp-modal-icon">
            <Receipt size={25} />
          </div>

          <button
            type="button"
            className="kv-exp-icon-button"
            aria-label="Close expense form"
            disabled={saving}
            onClick={() => {
              if (uncertain) onSuccess?.();
              onClose();
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div>
          <h2 id="expense-modal-title">
            {editing ? "Edit expense" : "Add expense"}
          </h2>

          <p className="kv-exp-muted">
            Record your business expenses and maintain
            accurate financial records.
          </p>
        </div>

        <form
          className="kv-exp-form"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="kv-exp-error" role="alert">
              <TriangleAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <fieldset
            disabled={saving || uncertain}
            className="kv-exp-fieldset"
          >
            <label className="kv-exp-field">
              Expense title *

              <input
                name="title"
                value={form.title}
                onChange={changeField}
                placeholder="Example: Electricity bill"
                maxLength={150}
                required
                autoFocus
              />
            </label>

            <div className="kv-exp-form-grid">
              <label className="kv-exp-field">
                Category *

                <select
                  name="category"
                  value={form.category}
                  onChange={changeField}
                  required
                >
                  {Object.entries(
                    EXPENSE_CATEGORY_LABELS
                  ).map(([value, label]) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kv-exp-field">
                Amount (₹) *

                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={changeField}
                  placeholder="0.00"
                  required
                />
              </label>

              <label className="kv-exp-field">
                Payment method

                <select
                  name="paymentMethod"
                  value={form.paymentMethod}
                  onChange={changeField}
                >
                  <option value="">
                    Not specified
                  </option>

                  {PAYMENT_METHODS.map((method) => (
                    <option
                      key={method}
                      value={method}
                    >
                      {PAYMENT_METHOD_LABELS[method] ||
                        method}
                    </option>
                  ))}
                </select>
              </label>

              <label className="kv-exp-field">
                Expense date *

                <input
                  type="date"
                  name="expenseDate"
                  value={form.expenseDate}
                  max={formatApiDate()}
                  onChange={changeField}
                  required
                />
              </label>
            </div>

            <label className="kv-exp-field">
              Description (optional)

              <textarea
                name="description"
                value={form.description}
                onChange={changeField}
                rows={4}
                maxLength={255}
                placeholder="Additional expense details..."
              />

              <small>
                {form.description.length}/255 characters
              </small>
            </label>
          </fieldset>

          {uncertain && (
            <div className="kv-exp-warning">
              The request may have reached the server.
              Close this form and check your expense
              history before submitting another expense.
            </div>
          )}

          <div className="kv-exp-modal-actions">
            <button
              type="button"
              className="kv-exp-button kv-exp-button--secondary"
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
              className="kv-exp-button"
              disabled={saving || uncertain}
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="kv-exp-spin"
                />
              ) : (
                <Receipt size={18} />
              )}

              {saving
                ? "Saving..."
                : editing
                  ? "Save changes"
                  : "Add expense"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}