import {
  useState,
  useEffect,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  X,
  Phone,
  Mail,
  MapPin,
  ReceiptText,
  BookOpen,
  Plus,
  LoaderCircle,
  TriangleAlert,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import {
  getCustomerById,
  getCustomerTransactions,
} from "../../services/customerService";

import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatEnumLabel,
  formatPhoneNumber,
  getInitials,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import {
  ROUTES,
  getBillDetailsRoute,
  getCustomerKhataRoute,
} from "../../constants/routes";

export default function CustomerDetails({
  shopId,
  customerId,
  onClose,
}) {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const [customerData, transactionData] =
          await Promise.all([
            getCustomerById(shopId, customerId),
            getCustomerTransactions(shopId, customerId),
          ]);

        if (!active) return;

        setCustomer(customerData);

        setTransactions(
          [...(transactionData || [])].sort(
            (first, second) =>
              new Date(second.createdAt).getTime() -
              new Date(first.createdAt).getTime()
          )
        );
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load customer details."
          )
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, customerId, refreshKey]);

  const openKhata = () => {
    onClose();

    navigate(
      getCustomerKhataRoute(customerId)
    );
  };

  const createBill = () => {
    onClose();

    navigate(
      `${ROUTES.CREATE_BILL}?customerId=${customerId}`
    );
  };

  const openBill = (transactionId) => {
    onClose();

    navigate(
      getBillDetailsRoute(transactionId)
    );
  };

  return (
    <div className="kv-catalog-overlay">
      <section
        className="kv-catalog-modal kv-customer-details"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-details-title"
      >
        <div className="kv-catalog-modal__header">
          <div>
            <h2 id="customer-details-title">
              Customer profile
            </h2>

            <p>
              Contact information and purchase history.
            </p>
          </div>

          <button
            type="button"
            className="kv-catalog-icon"
            onClick={onClose}
            aria-label="Close customer profile"
          >
            <X size={21} />
          </button>
        </div>

        <div className="kv-catalog-modal__body">
          {loading ? (
            <div className="kv-catalog-empty">
              <LoaderCircle
                size={32}
                className="kv-catalog-spin"
              />

              <strong>Loading customer profile...</strong>
            </div>
          ) : error ? (
            <div className="kv-catalog-empty">
              <TriangleAlert size={32} />

              <strong>Unable to load profile</strong>

              <p>{error}</p>

              <button
                type="button"
                className="kv-catalog-button"
                onClick={() =>
                  setRefreshKey((previous) => previous + 1)
                }
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : customer ? (
            <>
              <div className="kv-customer-profile">
                <div className="kv-customer-avatar kv-customer-avatar--large">
                  {getInitials(customer.name)}
                </div>

                <div className="kv-catalog-grow">
                  <h2>{customer.name}</h2>

                  <div>
                    <span
                      className={`kv-catalog-status ${
                        customer.active
                          ? "kv-catalog-status--active"
                          : "kv-catalog-status--inactive"
                      }`}
                    >
                      {customer.active
                        ? "Active customer"
                        : "Inactive customer"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="kv-customer-contact-grid">
                <div>
                  <Phone size={17} />

                  <span>
                    {customer.phoneNumber
                      ? formatPhoneNumber(customer.phoneNumber)
                      : "No mobile number"}
                  </span>
                </div>

                <div>
                  <Mail size={17} />

                  <span>
                    {customer.email || "No email address"}
                  </span>
                </div>

                <div>
                  <MapPin size={17} />

                  <span>
                    {customer.address || "No address provided"}
                  </span>
                </div>

                <div>
                  <CalendarDays size={17} />

                  <span>
                    Joined {formatDate(customer.createdAt)}
                  </span>
                </div>
              </div>

              <div className="kv-customer-summary">
                <div>
                  <span>Total purchases</span>

                  <strong>
                    {formatCurrency(customer.totalPurchases)}
                  </strong>
                </div>

                <div>
                  <span>Pending balance</span>

                  <strong
                    className={
                      Number(customer.pendingBalance) > 0
                        ? "text-warning"
                        : "text-success"
                    }
                  >
                    {formatCurrency(customer.pendingBalance)}
                  </strong>
                </div>

                <div>
                  <span>Total transactions</span>

                  <strong>
                    {formatNumber(customer.totalTransactions)}
                  </strong>
                </div>
              </div>

              {customer.notes && (
                <div className="kv-customer-notes">
                  <strong>Customer notes</strong>

                  <p>{customer.notes}</p>
                </div>
              )}

              <h3 className="kv-catalog-form-heading">
                Transaction history
              </h3>

              {transactions.length === 0 ? (
                <div className="kv-catalog-empty">
                  <ReceiptText size={32} />

                  <strong>No transactions yet</strong>

                  <p>
                    Customer transactions will appear here
                    after billing.
                  </p>
                </div>
              ) : (
                <div className="kv-catalog-table-wrapper">
                  <table className="kv-customer-history-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Pending</th>
                        <th>Payment</th>
                        <th>Bill status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactions.map((transaction) => (
                        <tr key={transaction.id}>
                          <td>
                            <button
                              type="button"
                              className="kv-customer-link"
                              onClick={() =>
                                openBill(transaction.id)
                              }
                            >
                              {transaction.invoiceNumber}
                            </button>
                          </td>

                          <td>
                            {formatDate(transaction.transactionDate)}
                          </td>

                          <td>
                            {formatCurrency(transaction.totalAmount)}
                          </td>

                          <td>
                            {formatCurrency(transaction.pendingAmount)}
                          </td>

                          <td>
                            <span
                              className={
                                transaction.paymentStatus === "PAID"
                                  ? "text-success"
                                  : "text-warning"
                              }
                            >
                              {formatEnumLabel(
                                transaction.paymentStatus
                              )}
                            </span>
                          </td>

                          <td>
                            {formatEnumLabel(
                              transaction.transactionStatus
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="kv-catalog-modal__footer">
          <button
            type="button"
            className="kv-catalog-button kv-catalog-button--secondary"
            onClick={onClose}
          >
            Close
          </button>

          <button
            type="button"
            className="kv-catalog-button kv-catalog-button--secondary"
            disabled={!customer || loading || Boolean(error)}
            onClick={openKhata}
          >
            <BookOpen size={17} />

            Digital Khata
          </button>

          <button
            type="button"
            className="kv-catalog-button"
            disabled={
              !customer?.active ||
              loading ||
              Boolean(error)
            }
            onClick={createBill}
          >
            <Plus size={17} />

            Create bill
          </button>
        </div>
      </section>
    </div>
  );
}