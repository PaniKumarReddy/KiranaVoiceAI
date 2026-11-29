import { useRef, useState } from "react";
import { X, Wallet, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import { collectPendingPayment } from "../../services/khataService";
import { recordPayment } from "../../services/paymentService";

import { formatCurrency } from "../../utils/formatters";
import { generateRequestId, getErrorMessage } from "../../utils/helpers";
import { isValidMoney } from "../../utils/validators";

import "../../styles/finance.css";

export default function CollectPaymentModal({
  shopId,
  customer,
  bill,
  onClose,
  onSuccess,
}) {
  const balance = Number(
    bill?.pendingAmount ?? customer?.pendingBalance ?? 0
  );

  const [amount, setAmount] = useState(String(balance));
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);

  const requestId = useRef(generateRequestId());
  const payloadRef = useRef(null);
  const operationLock = useRef(false);

  const submit = async (event) => {
    event.preventDefault();

    if (operationLock.current) return;

    setError("");

    if (!payloadRef.current) {
      const value = Number(amount);

      if (
        !amount ||
        !isValidMoney(amount) ||
        value <= 0 ||
        value > balance
      ) {
        setError("Enter a valid amount within the pending balance.");
        return;
      }

      payloadRef.current = {
        requestId: requestId.current,
        amount: value,
        paymentMethod,
        referenceNumber: referenceNumber.trim() || null,
        notes: notes.trim() || null,
        ...(bill
          ? { transactionId: bill.id }
          : { customerId: customer.customerId ?? customer.id }),
      };
    }

    operationLock.current = true;
    setSaving(true);
    setLocked(true);

    try {
      const result = bill
        ? await recordPayment(shopId, payloadRef.current)
        : await collectPendingPayment(shopId, payloadRef.current);

      toast.success("Payment recorded successfully.");
      onSuccess?.(result);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to record payment."));

      const status = err.response?.status;

      if ([400, 401, 403, 404, 422].includes(status)) {
        payloadRef.current = null;
        requestId.current = generateRequestId();
        setLocked(false);
      }
    } finally {
      operationLock.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      className="kv-fin-overlay"
      onClick={() => !saving && onClose()}
    >
      <section
        className="kv-fin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="collect-payment-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="kv-fin-panel-header">
          <div className="kv-fin-modal-icon">
            <Wallet size={25} />
          </div>

          <button
            className="kv-fin-icon"
            onClick={onClose}
            disabled={saving}
            aria-label="Close payment dialog"
          >
            <X size={20} />
          </button>
        </div>

        <h2 id="collect-payment-title">Collect payment</h2>

        <p className="kv-fin-muted">
          Record payment received from{" "}
          {customer?.customerName ||
            customer?.name ||
            bill?.customerName ||
            "customer"}.
        </p>

        <div className="kv-fin-balance-box">
          <span>Outstanding balance</span>
          <strong>{formatCurrency(balance)}</strong>
        </div>

        <form className="kv-fin-form" onSubmit={submit}>
          {error && (
            <div className="kv-fin-error" role="alert">
              {error}
            </div>
          )}

          <label className="kv-fin-field">
            Amount received (₹)

            <input
              type="number"
              min="0.01"
              max={balance}
              step="0.01"
              value={amount}
              disabled={locked}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </label>

          <button
            type="button"
            className="kv-fin-link"
            disabled={locked}
            onClick={() => setAmount(String(balance))}
          >
            Collect full balance
          </button>

          <label className="kv-fin-field">
            Payment method

            <select
              value={paymentMethod}
              disabled={locked}
              onChange={(event) => setPaymentMethod(event.target.value)}
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="BANK_TRANSFER">Bank transfer</option>
            </select>
          </label>

          <label className="kv-fin-field">
            Reference number (optional)

            <input
              value={referenceNumber}
              maxLength={255}
              disabled={locked}
              onChange={(event) =>
                setReferenceNumber(event.target.value)
              }
              placeholder="Payment reference"
            />
          </label>

          <label className="kv-fin-field">
            Notes (optional)

            <textarea
              rows={3}
              maxLength={255}
              value={notes}
              disabled={locked}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Add payment notes..."
            />
          </label>

          <div className="kv-fin-info-line">
            <span>Expected remaining balance</span>

            <strong>
              {formatCurrency(
                Math.max(0, balance - (Number(amount) || 0))
              )}
            </strong>
          </div>

          {locked && !saving && (
            <p className="kv-fin-muted">
              Retry the same payment request. Check payment history
              before starting another payment.
            </p>
          )}

          <div className="kv-fin-actions">
            <button
              type="button"
              className="kv-fin-button kv-fin-button--secondary"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="kv-fin-button"
              disabled={saving || balance <= 0}
            >
              {saving && (
                <LoaderCircle size={18} className="kv-fin-spin" />
              )}

              {locked ? "Retry payment" : "Record payment"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}