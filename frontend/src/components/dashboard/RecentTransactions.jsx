import { useNavigate } from "react-router-dom";

import {
  ReceiptText,
  ArrowRight,
  ArrowUpRight,
  Mic,
} from "lucide-react";

import {
  ROUTES,
  getBillDetailsRoute,
} from "../../constants/routes";

import {
  formatCurrency,
  formatDateTime,
  formatEnumLabel,
} from "../../utils/formatters";

function getStatusClass(transaction) {
  if (transaction.transactionStatus === "CANCELLED") {
    return "cancelled";
  }

  if (transaction.transactionStatus !== "CONFIRMED") {
    return "draft";
  }

  switch (transaction.paymentStatus) {
    case "PAID":
      return "paid";

    case "PARTIALLY_PAID":
      return "partial";

    case "UNPAID":
      return "unpaid";

    default:
      return "draft";
  }
}

function getStatusLabel(transaction) {
  if (transaction.transactionStatus !== "CONFIRMED") {
    return formatEnumLabel(
      transaction.transactionStatus
    );
  }

  return formatEnumLabel(
    transaction.paymentStatus
  );
}

export default function RecentTransactions({
  transactions = [],
}) {
  const navigate = useNavigate();

  const recentTransactions = [...transactions]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    )
    .slice(0, 6);

  return (
    <section className="kv-dashboard-panel">
      <div className="kv-dashboard-panel__header">
        <div>
          <h2>Recent transactions</h2>

          <p>Latest bills for the selected date.</p>
        </div>

        <button
          type="button"
          className="kv-dashboard-text-button"
          onClick={() => navigate(ROUTES.BILLING)}
        >
          View all

          <ArrowRight size={16} />
        </button>
      </div>

      {recentTransactions.length === 0 ? (
        <div className="kv-dashboard-empty">
          <ReceiptText size={35} />

          <strong>No transactions found</strong>

          <p>
            Create your first customer bill to start
            tracking business transactions.
          </p>

          <button
            type="button"
            className="kv-dashboard-primary-button"
            onClick={() => navigate(ROUTES.CREATE_BILL)}
          >
            Create bill
          </button>
        </div>
      ) : (
        <div className="kv-dashboard-table-wrapper">
          <table className="kv-dashboard-table">
            <thead>
              <tr>
                <th>Invoice</th>

                <th>Customer</th>

                <th>Date & time</th>

                <th>Amount</th>

                <th>Pending</th>

                <th>Status</th>

                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <div className="kv-transaction-invoice">
                      <strong>
                        {transaction.invoiceNumber ||
                          `#${transaction.id}`}
                      </strong>

                      {transaction.voiceGenerated && (
                        <span
                          className="kv-transaction-voice"
                          title="Created using voice"
                          aria-label="Created using voice"
                        >
                          <Mic size={12} />
                        </span>
                      )}
                    </div>
                  </td>

                  <td>
                    {transaction.customerName ||
                      "Walk-in customer"}
                  </td>

                  <td>
                    {formatDateTime(
                      transaction.createdAt
                    )}
                  </td>

                  <td className="kv-dashboard-table__amount">
                    {formatCurrency(
                      transaction.totalAmount
                    )}
                  </td>

                  <td
                    className={
                      Number(transaction.pendingAmount) > 0
                        ? "text-warning"
                        : ""
                    }
                  >
                    {formatCurrency(
                      transaction.pendingAmount
                    )}
                  </td>

                  <td>
                    <span
                      className={`kv-payment-status kv-payment-status--${getStatusClass(
                        transaction
                      )}`}
                    >
                      {getStatusLabel(transaction)}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="kv-dashboard-icon-button"
                      aria-label={`View invoice ${
                        transaction.invoiceNumber ||
                        transaction.id
                      }`}
                      title="View bill"
                      onClick={() =>
                        navigate(
                          getBillDetailsRoute(
                            transaction.id
                          )
                        )
                      }
                    >
                      <ArrowUpRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}