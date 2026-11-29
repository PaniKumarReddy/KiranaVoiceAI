import {
  AudioLines,
  UserRound,
  Volume2,
  CheckCircle2,
  CircleHelp,
  ShieldCheck,
  XCircle,
  ExternalLink,
  ReceiptText,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  formatCurrency,
  formatQuantity,
  formatTime,
} from "../../utils/formatters";

import {
  getBillDetailsRoute,
  getCustomerKhataRoute,
  ROUTES,
} from "../../constants/routes";

function SummaryRow({ label, value }) {
  return (
    <div className="kv-voice-summary-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ResultDetails({ result }) {
  if (!result) return null;

  const {
    bill,
    dashboard,
    product,
    customer,
    expense,
    khata,
    inventoryMovement,
    payment,
    report,
  } = result;

  return (
    <>
      {bill && (
        <div className="kv-voice-result">
          <div className="kv-voice-result-heading">
            <ReceiptText size={19} />

            <strong>
              {bill.invoiceNumber || "Bill summary"}
            </strong>
          </div>

          <p>
            {bill.customerName || "Walk-in customer"}
          </p>

          {(bill.items || []).map((item, index) => (
            <SummaryRow
              key={item.id || index}
              label={`${item.productName} · ${formatQuantity(
                item.quantity,
                item.unit
              )}`}
              value={formatCurrency(item.totalAmount)}
            />
          ))}

          <SummaryRow
            label="Discount"
            value={formatCurrency(bill.discount)}
          />

          <div className="kv-voice-result-total">
            <SummaryRow
              label="Total amount"
              value={formatCurrency(bill.totalAmount)}
            />
          </div>

          <SummaryRow
            label="Paid"
            value={formatCurrency(bill.paidAmount)}
          />

          <SummaryRow
            label="Pending"
            value={formatCurrency(bill.pendingAmount)}
          />

          {bill.id && (
            <Link
              className="kv-voice-result-link"
              to={getBillDetailsRoute(bill.id)}
            >
              View bill
              <ExternalLink size={14} />
            </Link>
          )}
        </div>
      )}

      {dashboard && (
        <div className="kv-voice-result">
          <strong>Business summary</strong>

          <SummaryRow
            label="Total sales"
            value={formatCurrency(dashboard.totalSales)}
          />

          <SummaryRow
            label="Gross profit"
            value={formatCurrency(dashboard.grossProfit)}
          />

          <SummaryRow
            label="Net operating profit"
            value={formatCurrency(dashboard.netProfit)}
          />

          <SummaryRow
            label="Expenses"
            value={formatCurrency(dashboard.totalExpenses)}
          />

          <SummaryRow
            label="Customers served"
            value={dashboard.customersServed}
          />

          <Link
            className="kv-voice-result-link"
            to={ROUTES.DASHBOARD}
          >
            View dashboard
            <ExternalLink size={14} />
          </Link>
        </div>
      )}

      {product && (
        <div className="kv-voice-result">
          <strong>{product.name}</strong>

          <SummaryRow
            label="Selling price"
            value={formatCurrency(product.sellingPrice)}
          />

          <SummaryRow
            label="Available stock"
            value={formatQuantity(
              product.stockQuantity,
              product.unit
            )}
          />
        </div>
      )}

      {customer && (
        <div className="kv-voice-result">
          <strong>{customer.name}</strong>

          <SummaryRow
            label="Phone number"
            value={customer.phoneNumber || "Not provided"}
          />

          <SummaryRow
            label="Pending balance"
            value={formatCurrency(customer.pendingBalance)}
          />
        </div>
      )}

      {expense && (
        <div className="kv-voice-result">
          <strong>{expense.title}</strong>

          <SummaryRow
            label="Expense amount"
            value={formatCurrency(expense.amount)}
          />
        </div>
      )}

      {khata && (
        <div className="kv-voice-result">
          <strong>{khata.customerName}</strong>

          <SummaryRow
            label="Pending balance"
            value={formatCurrency(khata.pendingBalance)}
          />

          <SummaryRow
            label="Overdue amount"
            value={formatCurrency(khata.overdueAmount)}
          />

          {khata.customerId && (
            <Link
              className="kv-voice-result-link"
              to={getCustomerKhataRoute(khata.customerId)}
            >
              View customer Khata
              <ExternalLink size={14} />
            </Link>
          )}
        </div>
      )}

      {inventoryMovement && (
        <div className="kv-voice-result">
          <strong>
            {inventoryMovement.productName}
          </strong>

          <SummaryRow
            label="Previous stock"
            value={formatQuantity(
              inventoryMovement.previousStock,
              inventoryMovement.unit
            )}
          />

          <SummaryRow
            label="Updated stock"
            value={formatQuantity(
              inventoryMovement.updatedStock,
              inventoryMovement.unit
            )}
          />
        </div>
      )}

      {payment && (
        <div className="kv-voice-result">
          <strong>Payment recorded</strong>

          <SummaryRow
            label="Amount"
            value={formatCurrency(payment.amount)}
          />

          <SummaryRow
            label="Customer"
            value={payment.customerName || "Walk-in"}
          />
        </div>
      )}

      {report && (
        <div className="kv-voice-result">
          <strong>Financial report</strong>

          <SummaryRow
            label="Total sales"
            value={formatCurrency(report.totalSales)}
          />

          <SummaryRow
            label="Net operating profit"
            value={formatCurrency(report.netProfit)}
          />

          <SummaryRow
            label="Total expenses"
            value={formatCurrency(report.totalExpenses)}
          />

          <Link
            className="kv-voice-result-link"
            to={ROUTES.REPORTS}
          >
            View reports
            <ExternalLink size={14} />
          </Link>
        </div>
      )}
    </>
  );
}

export default function VoiceMessage({
  message,
  pending = false,
  busy = false,
  onConfirm,
  onCancel,
  onSpeak,
  onSuggestion,
}) {
  const isUser = message.role === "user";
  const result = message.result;

  return (
    <article
      className={`kv-voice-message ${
        isUser
          ? "kv-voice-message--user"
          : "kv-voice-message--assistant"
      }`}
    >
      <div className="kv-voice-message-avatar">
        {isUser ? (
          <UserRound size={19} />
        ) : (
          <AudioLines size={21} />
        )}
      </div>

      <div className="kv-voice-message-body">
        <div className="kv-voice-message-meta">
          <strong>
            {isUser ? "You" : "KiranaVoice AI"}
          </strong>

          <small>{formatTime(message.createdAt)}</small>

          {!isUser && (
            <button
              type="button"
              className="kv-voice-icon-button"
              aria-label="Read response aloud"
              title="Read response aloud"
              disabled={busy}
              onClick={() => onSpeak?.(message)}
            >
              <Volume2 size={16} />
            </button>
          )}
        </div>

        <p className="kv-voice-message-text">
          {message.text}
        </p>

        {!isUser && result && (
          <>
            {result.success &&
              result.actionCompleted && (
                <div className="kv-voice-result-status is-success">
                  <CheckCircle2 size={16} />
                  Action completed
                </div>
              )}

            {result.clarificationRequired && (
              <div className="kv-voice-result-status is-warning">
                <CircleHelp size={16} />
                More information required
              </div>
            )}

            {result.success === false && (
              <div className="kv-voice-result-status is-error">
                <XCircle size={16} />
                Command not completed
              </div>
            )}

            <ResultDetails result={result} />

            {pending && (
              <div className="kv-voice-confirmation">
                <div>
                  <ShieldCheck size={19} />
                  <strong>Confirmation required</strong>
                </div>

                <p>
                  Review the requested action before
                  applying changes to your business.
                </p>

                <div className="kv-voice-confirmation-actions">
                  <button
                    type="button"
                    className="kv-voice-button kv-voice-button--secondary"
                    disabled={busy}
                    onClick={onCancel}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="kv-voice-button"
                    disabled={busy}
                    onClick={onConfirm}
                  >
                    <CheckCircle2 size={17} />
                    Confirm action
                  </button>
                </div>
              </div>
            )}

            {!pending &&
              Array.isArray(result.suggestions) &&
              result.suggestions.length > 0 && (
                <div className="kv-voice-message-suggestions">
                  {result.suggestions
                    .slice(0, 5)
                    .map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          onSuggestion?.(suggestion)
                        }
                      >
                        {suggestion}
                      </button>
                    ))}
                </div>
              )}
          </>
        )}
      </div>
    </article>
  );
}