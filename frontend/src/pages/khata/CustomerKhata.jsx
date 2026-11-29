import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Wallet,
  BookOpen,
  Phone,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  LoaderCircle,
  TriangleAlert,
  ReceiptText,
  Plus,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import CollectPaymentModal from "../../components/khata/CollectPaymentModal";

import useShop from "../../hooks/useShop";
import { getCustomerKhata } from "../../services/khataService";

import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import {
  ROUTES,
  getBillDetailsRoute,
} from "../../constants/routes";

import "../../styles/finance.css";

export default function CustomerKhata() {
  const { shopId } = useShop();
  const { customerId } = useParams();

  return (
    <CustomerLedger
      key={`${shopId}-${customerId}`}
      shopId={shopId}
      customerId={customerId}
    />
  );
}

function CustomerLedger({ shopId, customerId }) {
  const navigate = useNavigate();

  const [khata, setKhata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [collectOpen, setCollectOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (
      !shopId ||
      !Number.isSafeInteger(Number(customerId)) ||
      Number(customerId) <= 0
    ) {
      setError("Invalid shop or customer.");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getCustomerKhata(shopId, customerId);

        if (active) setKhata(data);
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load customer ledger."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, customerId, refreshKey]);

  const refresh = () => setRefreshKey((value) => value + 1);

  return (
    <div className="kv-fin-page">
      <PageHeader
        eyebrow="CUSTOMER CREDIT LEDGER"
        title="Customer Khata"
        description="Review credit purchases and customer repayments."
        actions={
          <button
            className="kv-fin-button kv-fin-button--secondary"
            onClick={() => navigate(ROUTES.KHATA)}
          >
            <ArrowLeft size={18} />
            Back to Digital Khata
          </button>
        }
      />

      {loading ? (
        <div className="kv-fin-panel kv-fin-empty">
          <LoaderCircle size={36} className="kv-fin-spin" />
          <h3>Loading customer ledger...</h3>
        </div>
      ) : error ? (
        <div className="kv-fin-panel kv-fin-empty">
          <TriangleAlert size={36} />
          <h3>Unable to load ledger</h3>
          <p>{error}</p>

          <button className="kv-fin-button" onClick={refresh}>
            Retry
          </button>
        </div>
      ) : khata ? (
        <>
          <section className="kv-fin-panel">
            <div className="kv-fin-profile">
              <div className="kv-fin-avatar kv-fin-avatar--large">
                {getInitials(khata.customerName || "Customer")}
              </div>

              <div className="kv-fin-profile-info">
                <h2>{khata.customerName}</h2>

                <p>
                  <Phone size={15} />
                  {khata.phoneNumber || "Phone number not provided"}
                </p>

                <span className="kv-fin-badge">
                  Customer #{khata.customerId}
                </span>
              </div>

              <div className="kv-fin-actions">
                <button
                  className="kv-fin-button kv-fin-button--secondary"
                  onClick={() =>
                    navigate(
                      `${ROUTES.CREATE_BILL}?customerId=${customerId}`
                    )
                  }
                >
                  <Plus size={17} />
                  New bill
                </button>

                <button
                  className="kv-fin-button"
                  disabled={Number(khata.pendingBalance) <= 0}
                  onClick={() => setCollectOpen(true)}
                >
                  <Wallet size={18} />
                  Collect payment
                </button>
              </div>
            </div>
          </section>

          <div className="kv-fin-stats">
            <div className="kv-fin-stat">
              <div className="kv-fin-info-line">
                <span>Total credit issued</span>
                <ArrowUpRight size={21} />
              </div>

              <strong>{formatCurrency(khata.totalDebit)}</strong>
              <small>Credit purchases recorded</small>
            </div>

            <div className="kv-fin-stat">
              <div className="kv-fin-info-line">
                <span>Credit repaid</span>
                <ArrowDownLeft size={21} />
              </div>

              <strong className="kv-fin-positive">
                {formatCurrency(khata.totalCredit)}
              </strong>

              <small>Repayments against customer credit</small>
            </div>

            <div className="kv-fin-stat kv-fin-stat--primary">
              <span>Outstanding balance</span>

              <strong>
                {formatCurrency(khata.pendingBalance)}
              </strong>

              <small>Remaining customer credit</small>
            </div>

            <div className="kv-fin-stat">
              <span>Overdue amount</span>

              <strong className="kv-fin-negative">
                {formatCurrency(khata.overdueAmount)}
              </strong>

              <small>
                Next due:{" "}
                {khata.nextDueDate
                  ? formatDate(khata.nextDueDate)
                  : "Not specified"}
              </small>
            </div>
          </div>

          <section className="kv-fin-panel">
            <div className="kv-fin-panel-header">
              <div>
                <h2>Credit ledger history</h2>
                <p>Complete history of customer credit and repayments.</p>
              </div>

              <button
                className="kv-fin-icon"
                onClick={refresh}
                aria-label="Refresh ledger"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            {!khata.entries?.length ? (
              <div className="kv-fin-empty">
                <BookOpen size={42} />
                <h3>No ledger entries</h3>
                <p>Credit purchases and repayments will appear here.</p>
              </div>
            ) : (
              <div className="kv-fin-table-wrapper">
                <table className="kv-fin-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Transaction</th>
                      <th>Debit</th>
                      <th>Credit</th>
                      <th>Running balance</th>
                      <th>Due date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {khata.entries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{formatDateTime(entry.createdAt)}</td>

                        <td>
                          <div className="kv-fin-ledger-description">
                            {Number(entry.debitAmount) > 0 ? (
                              <div className="kv-fin-entry-icon kv-fin-entry-icon--debit">
                                <ArrowUpRight size={18} />
                              </div>
                            ) : (
                              <div className="kv-fin-entry-icon kv-fin-entry-icon--credit">
                                <ArrowDownLeft size={18} />
                              </div>
                            )}

                            <span>{entry.description || "Ledger entry"}</span>
                          </div>
                        </td>

                        <td>
                          {entry.transactionId ? (
                            <button
                              className="kv-fin-link"
                              onClick={() =>
                                navigate(
                                  getBillDetailsRoute(entry.transactionId)
                                )
                              }
                            >
                              <ReceiptText size={15} />
                              View bill
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="kv-fin-negative">
                          {Number(entry.debitAmount) > 0
                            ? formatCurrency(entry.debitAmount)
                            : "—"}
                        </td>

                        <td className="kv-fin-positive">
                          {Number(entry.creditAmount) > 0
                            ? formatCurrency(entry.creditAmount)
                            : "—"}
                        </td>

                        <td>
                          <strong>
                            {formatCurrency(entry.runningBalance)}
                          </strong>
                        </td>

                        <td>
                          {entry.dueDate
                            ? formatDate(entry.dueDate)
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}

      {collectOpen && khata && (
        <CollectPaymentModal
          shopId={shopId}
          customer={khata}
          onClose={() => setCollectOpen(false)}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}