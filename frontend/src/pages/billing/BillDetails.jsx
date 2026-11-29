import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  Printer,
  ReceiptText,
  CheckCircle2,
  LoaderCircle,
  TriangleAlert,
  XCircle,
  Store,
  UserRound,
  Mic,
  RefreshCw,
  BookOpen,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";

import useShop from "../../hooks/useShop";

import {
  getBillById,
  confirmBill,
  cancelBill,
} from "../../services/billingService";

import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatQuantity,
  formatEnumLabel,
  formatPercentage,
} from "../../utils/formatters";

import {
  generateRequestId,
  getErrorMessage,
} from "../../utils/helpers";

import { isValidMoney } from "../../utils/validators";

import {
  ROUTES,
  getCustomerKhataRoute,
} from "../../constants/routes";

import "../../styles/billing.css";

export default function BillDetails() {
  const { shopId } = useShop();
  const { transactionId } = useParams();

  return (
    <BillDetailsWorkspace
      key={`${shopId}-${transactionId}`}
      shopId={shopId}
      transactionId={transactionId}
    />
  );
}

function BillDetailsWorkspace({ shopId, transactionId }) {
  const navigate = useNavigate();

  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [dueDate, setDueDate] = useState("");

  const [confirmationAttempted, setConfirmationAttempted] =
    useState(false);

  const requestId = useRef(generateRequestId());
  const confirmationPayload = useRef(null);
  const operationLock = useRef(false);
  const activeRef = useRef(true);

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!shopId || !Number.isSafeInteger(Number(transactionId)) ||
        Number(transactionId) <= 0) {
      setError("Invalid shop or transaction.");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getBillById(
          shopId,
          transactionId
        );

        if (!active) return;

        setBill(data);

        if (!confirmationPayload.current) {
          setPaidAmount(String(data.totalAmount ?? 0));
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load bill.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, transactionId, refreshKey]);

  const isDraft =
    bill?.transactionStatus === "DRAFT" ||
    bill?.transactionStatus === "PENDING_CONFIRMATION";

  const isConfirmed =
    bill?.transactionStatus === "CONFIRMED";

  const total = Number(bill?.totalAmount || 0);

  const pending = Math.max(
    0,
    total - Number(paidAmount || 0)
  );

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const confirm = async () => {
    if (!isDraft || operationLock.current) return;

    setActionError("");

    if (!confirmationPayload.current) {
      const amount = Number(paidAmount);

      if (!bill.items?.length) {
        setActionError("An empty bill cannot be confirmed.");
        return;
      }

      if (
        paidAmount === "" ||
        !isValidMoney(paidAmount) ||
        amount < 0 ||
        amount > total
      ) {
        setActionError("Enter a valid payment amount.");
        return;
      }

      if (amount < total && !bill.customerId) {
        setActionError(
          "Credit billing requires a registered customer."
        );
        return;
      }

      if (dueDate && dueDate < bill.transactionDate) {
        setActionError("Invalid payment due date.");
        return;
      }
    }

    if (!window.confirm("Confirm this draft bill?")) return;

    if (!confirmationPayload.current) {
      const amount = Number(paidAmount);

      confirmationPayload.current = {
        requestId: requestId.current,
        transactionId: bill.id,
        paidAmount: amount,
        paymentMethod:
          amount === 0 ? "CREDIT" : paymentMethod,
        dueDate:
          amount < total && dueDate ? dueDate : null,
        notes: bill.notes || null,
      };
    }

    operationLock.current = true;
    setBusy(true);
    setConfirmationAttempted(true);

    try {
      const updated = await confirmBill(
        shopId,
        confirmationPayload.current
      );

      if (activeRef.current) {
        setBill(updated);
        toast.success("Bill confirmed successfully.");
      }
    } catch (err) {
      if (activeRef.current) {
        setActionError(
          getErrorMessage(err, "Unable to confirm bill.")
        );
      }
    } finally {
      operationLock.current = false;

      if (activeRef.current) setBusy(false);
    }
  };

  const cancel = async () => {
    if (!isDraft || operationLock.current) return;

    if (
      !window.confirm(
        "Cancel this draft bill? This action cannot be undone."
      )
    ) {
      return;
    }

    operationLock.current = true;
    setBusy(true);
    setActionError("");

    try {
      await cancelBill(
        shopId,
        bill.id,
        "Cancelled by shop owner"
      );

      if (activeRef.current) {
        toast.success("Draft bill cancelled.");
        refresh();
      }
    } catch (err) {
      if (activeRef.current) {
        setActionError(
          getErrorMessage(err, "Unable to cancel bill.")
        );
      }
    } finally {
      operationLock.current = false;

      if (activeRef.current) setBusy(false);
    }
  };

  return (
    <div className="kv-billing-page">
      <div className="kv-bill-no-print">
        <PageHeader
          eyebrow="TRANSACTION DETAILS"
          title="Bill details"
          description="Review customer invoice and payment information."
          actions={
            <button
              className="kv-bill-button kv-bill-button--secondary"
              disabled={busy}
              onClick={() => navigate(ROUTES.BILLING)}
            >
              <ArrowLeft size={17} />
              Back to transactions
            </button>
          }
        />
      </div>

      {loading ? (
        <div className="kv-bill-panel kv-bill-empty">
          <LoaderCircle
            size={36}
            className="kv-bill-spin"
          />

          <h3>Loading bill...</h3>
        </div>
      ) : error ? (
        <div className="kv-bill-panel kv-bill-empty">
          <TriangleAlert size={36} />

          <h3>Unable to load bill</h3>

          <p>{error}</p>

          <button
            className="kv-bill-button"
            onClick={refresh}
          >
            Retry
          </button>
        </div>
      ) : bill ? (
        <>
          {actionError && (
            <div
              className="kv-bill-error kv-bill-no-print"
              role="alert"
            >
              <TriangleAlert size={18} />
              {actionError}
            </div>
          )}

          <div className="kv-bill-detail-actions kv-bill-no-print">
            <span className="kv-bill-badge">
              {formatEnumLabel(bill.transactionStatus)}
            </span>

            <span className="kv-bill-badge">
              {formatEnumLabel(bill.paymentStatus)}
            </span>

            <button
              className="kv-bill-icon"
              onClick={refresh}
              disabled={busy}
              title="Refresh bill"
              aria-label="Refresh bill"
            >
              <RefreshCw size={18} />
            </button>

            {isConfirmed && (
              <button
                className="kv-bill-button"
                onClick={() => window.print()}
              >
                <Printer size={18} />
                Print invoice
              </button>
            )}

            {isDraft && (
              <>
                <button
                  className="kv-bill-button kv-bill-button--secondary"
                  disabled={busy || confirmationAttempted}
                  onClick={() =>
                    navigate(
                      `${ROUTES.VOICE_ASSISTANT}?transactionId=${bill.id}`
                    )
                  }
                >
                  <Mic size={18} />
                  Edit through voice
                </button>

                <button
                  className="kv-bill-button kv-bill-button--danger"
                  disabled={busy || confirmationAttempted}
                  onClick={cancel}
                >
                  <XCircle size={18} />
                  Cancel draft
                </button>
              </>
            )}
          </div>

          <div className="kv-bill-detail-grid">
            <section
              className="kv-bill-panel kv-bill-invoice"
              id="kv-print-invoice"
            >
              <div className="kv-bill-invoice-header">
                <div className="kv-bill-shop-brand">
                  <div className="kv-bill-shop-icon">
                    <Store size={25} />
                  </div>

                  <div>
                    <h2>{bill.shopName || "KiranaVoice AI"}</h2>
                    <p>Powered by KiranaVoice AI</p>
                  </div>
                </div>

                <div className="kv-bill-invoice-number">
                  <span>
                    {isConfirmed ? "SALES INVOICE" : "BILL RECORD"}
                  </span>

                  <strong>{bill.invoiceNumber}</strong>

                  <small>
                    {formatDate(bill.transactionDate)}
                  </small>
                </div>
              </div>

              <div className="kv-bill-invoice-customer">
                <UserRound size={22} />

                <div>
                  <small>Billed to</small>

                  <h3>
                    {bill.customerName || "Walk-in customer"}
                  </h3>

                  {bill.customerPhoneNumber && (
                    <p>{bill.customerPhoneNumber}</p>
                  )}
                </div>
              </div>

              <div className="kv-bill-table-wrapper">
                <table className="kv-bill-table kv-invoice-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Unit price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(bill.items || []).map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{index + 1}</td>

                        <td>
                          <strong>{item.productName}</strong>
                        </td>

                        <td>
                          {formatQuantity(
                            item.quantity,
                            item.unit
                          )}
                        </td>

                        <td>
                          {formatCurrency(item.sellingPrice)}
                        </td>

                        <td>
                          {formatCurrency(item.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="kv-bill-invoice-totals">
                <div>
                  <span>Subtotal</span>
                  <strong>
                    {formatCurrency(bill.subtotal)}
                  </strong>
                </div>

                <div>
                  <span>Discount</span>
                  <strong>
                    − {formatCurrency(bill.discount)}
                  </strong>
                </div>

                <div className="kv-bill-invoice-grand">
                  <span>Grand total</span>
                  <strong>
                    {formatCurrency(bill.totalAmount)}
                  </strong>
                </div>

                <div>
                  <span>Amount paid</span>
                  <strong>
                    {formatCurrency(bill.paidAmount)}
                  </strong>
                </div>

                <div>
                  <span>Pending balance</span>

                  <strong
                    className={
                      Number(bill.pendingAmount) > 0
                        ? "text-warning"
                        : "text-success"
                    }
                  >
                    {formatCurrency(bill.pendingAmount)}
                  </strong>
                </div>
              </div>

              {bill.notes && (
                <div className="kv-bill-invoice-notes">
                  <strong>Notes</strong>
                  <p>{bill.notes}</p>
                </div>
              )}

              <div className="kv-bill-invoice-footer">
                <ReceiptText size={24} />

                <strong>Thank you for shopping with us!</strong>

                <p>
                  Your voice. Your business.
                </p>
              </div>
            </section>

            <aside className="kv-bill-detail-sidebar kv-bill-no-print">
              <section className="kv-bill-panel">
                <h2>Business insights</h2>

                <p className="kv-bill-muted">
                  Internal financial information
                </p>

                <div className="kv-bill-info-line">
                  <span>Purchase cost</span>
                  <strong>
                    {formatCurrency(bill.totalPurchaseCost)}
                  </strong>
                </div>

                <div className="kv-bill-info-line">
                  <span>Gross profit</span>

                  <strong
                    className={
                      Number(bill.grossProfit) >= 0
                        ? "text-success"
                        : "text-error"
                    }
                  >
                    {formatCurrency(bill.grossProfit)}
                  </strong>
                </div>

                <div className="kv-bill-info-line">
                  <span>Profit margin</span>

                  <strong>
                    {formatPercentage(bill.profitMargin)}
                  </strong>
                </div>

                <div className="kv-bill-info-line">
                  <span>Created at</span>

                  <strong>
                    {formatDateTime(bill.createdAt)}
                  </strong>
                </div>

                <div className="kv-bill-info-line">
                  <span>Billing source</span>

                  <strong>
                    {bill.voiceGenerated
                      ? "Voice assistant"
                      : "Manual billing"}
                  </strong>
                </div>

                {bill.customerId && (
                  <button
                    className="kv-bill-button kv-bill-button--secondary kv-bill-button--full"
                    onClick={() =>
                      navigate(
                        getCustomerKhataRoute(bill.customerId)
                      )
                    }
                  >
                    <BookOpen size={17} />
                    Customer Khata
                  </button>
                )}
              </section>

              {isDraft && (
                <section className="kv-bill-panel">
                  <h2>Confirm draft bill</h2>

                  <label className="kv-bill-field">
                    Amount received

                    <input
                      type="number"
                      min="0"
                      max={total}
                      step="0.01"
                      value={paidAmount}
                      disabled={busy || confirmationAttempted}
                      onChange={(event) =>
                        setPaidAmount(event.target.value)
                      }
                    />
                  </label>

                  <label className="kv-bill-field">
                    Payment method

                    <select
                      value={
                        Number(paidAmount) === 0
                          ? "CREDIT"
                          : paymentMethod
                      }
                      disabled={
                        busy ||
                        confirmationAttempted ||
                        Number(paidAmount) === 0
                      }
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                    >
                      <option value="CASH">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="CARD">Card</option>
                      <option value="BANK_TRANSFER">
                        Bank transfer
                      </option>
                      {Number(paidAmount) === 0 && (
                        <option value="CREDIT">Credit</option>
                      )}
                    </select>
                  </label>

                  <div className="kv-bill-info-line">
                    <span>Pending credit</span>

                    <strong className="text-warning">
                      {formatCurrency(pending)}
                    </strong>
                  </div>

                  {pending > 0 && (
                    <label className="kv-bill-field">
                      Due date

                      <input
                        type="date"
                        min={bill.transactionDate}
                        value={dueDate}
                        disabled={busy || confirmationAttempted}
                        onChange={(event) =>
                          setDueDate(event.target.value)
                        }
                      />
                    </label>
                  )}

                  <button
                    className="kv-bill-button kv-bill-button--full"
                    disabled={busy}
                    onClick={confirm}
                  >
                    {busy ? (
                      <LoaderCircle
                        size={18}
                        className="kv-bill-spin"
                      />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}

                    {confirmationAttempted
                      ? "Retry confirmation"
                      : "Confirm bill"}
                  </button>
                </section>
              )}

              {bill.voiceTranscript && (
                <section className="kv-bill-panel">
                  <h2>Voice transcript</h2>

                  <p className="kv-bill-transcript">
                    {bill.voiceTranscript}
                  </p>
                </section>
              )}
            </aside>
          </div>
        </>
      ) : null}
    </div>
  );
}