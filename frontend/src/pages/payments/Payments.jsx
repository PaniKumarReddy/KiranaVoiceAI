import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Wallet,
  Search,
  RefreshCw,
  Banknote,
  Smartphone,
  CreditCard,
  IndianRupee,
  ReceiptText,
  LoaderCircle,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import useShop from "../../hooks/useShop";

import {
  getAllPayments,
  getPaymentsBetweenDates,
} from "../../services/paymentService";

import {
  formatApiDate,
  formatCurrency,
  formatDateTime,
  formatEnumLabel,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import {
  ROUTES,
  getBillDetailsRoute,
} from "../../constants/routes";

import "../../styles/finance.css";

export default function Payments() {
  const { shopId } = useShop();
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("ALL");

  const [startDate, setStartDate] = useState(formatApiDate());
  const [endDate, setEndDate] = useState(formatApiDate());
  const [allDates, setAllDates] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {
    let active = true;

    setPayments([]);
    setPage(1);
    setError("");

    if (!shopId) {
      setLoading(false);
      return;
    }

    if (
      !allDates &&
      (!startDate || !endDate || startDate > endDate)
    ) {
      setError("Select a valid date range.");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);

      try {
        const data = allDates
          ? await getAllPayments(shopId)
          : await getPaymentsBetweenDates(
              shopId,
              startDate,
              endDate
            );

        if (active) setPayments(data || []);
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load payments."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, startDate, endDate, allDates, refreshKey]);

  const summary = useMemo(() => {
    return payments.reduce(
      (result, payment) => {
        const amount = Number(payment.amount || 0);

        result.total += amount;

        if (payment.paymentMethod === "CASH") {
          result.cash += amount;
        } else if (payment.paymentMethod === "UPI") {
          result.upi += amount;
        } else {
          result.other += amount;
        }

        return result;
      },
      { total: 0, cash: 0, upi: 0, other: 0 }
    );
  }, [payments]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return payments
      .filter((payment) => {
        const matchesSearch =
          !keyword ||
          [
            payment.customerName,
            payment.invoiceNumber,
            payment.referenceNumber,
            payment.id,
          ].some((value) =>
            String(value || "").toLowerCase().includes(keyword)
          );

        return (
          matchesSearch &&
          (method === "ALL" || payment.paymentMethod === method)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.paymentDate) - new Date(a.paymentDate)
      );
  }, [payments, search, method]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;

  const cards = [
    {
      label: "Total collected",
      value: summary.total,
      icon: IndianRupee,
      primary: true,
    },
    {
      label: "Cash payments",
      value: summary.cash,
      icon: Banknote,
    },
    {
      label: "UPI payments",
      value: summary.upi,
      icon: Smartphone,
    },
    {
      label: "Other payments",
      value: summary.other,
      icon: CreditCard,
    },
  ];

  return (
    <div className="kv-fin-page">
      <PageHeader
        eyebrow="FINANCIAL MANAGEMENT"
        title="Payments"
        description="Track all payments received by your shop."
        actions={
          <button
            className="kv-fin-button"
            onClick={() => navigate(ROUTES.KHATA)}
          >
            <Wallet size={18} />
            Collect pending payment
          </button>
        }
      />

      <div className="kv-fin-stats">
        {cards.map(({ label, value, icon: Icon, primary }) => (
          <div
            key={label}
            className={`kv-fin-stat ${
              primary ? "kv-fin-stat--primary" : ""
            }`}
          >
            <div className="kv-fin-info-line">
              <span>{label}</span>
              <Icon size={20} />
            </div>

            <strong>
              {loading || error || !shopId
                ? "—"
                : formatCurrency(value)}
            </strong>

            <small>Selected payment period</small>
          </div>
        ))}
      </div>

      <section className="kv-fin-panel">
        <div className="kv-fin-panel-header">
          <div>
            <h2>Payment history</h2>
            <p>View transaction and customer payment records.</p>
          </div>

          <button
            className="kv-fin-icon"
            disabled={loading}
            onClick={() => setRefreshKey((value) => value + 1)}
            aria-label="Refresh payments"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="kv-fin-toolbar">
          <div className="kv-fin-search">
            <Search size={18} />

            <input
              value={search}
              placeholder="Search customer or reference..."
              aria-label="Search payments"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            value={method}
            aria-label="Payment method filter"
            onChange={(event) => {
              setMethod(event.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All methods</option>
            <option value="CASH">Cash</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="MIXED">Mixed</option>
          </select>

          <label className="kv-fin-field">
            From

            <input
              type="date"
              value={startDate}
              max={formatApiDate()}
              disabled={allDates}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label className="kv-fin-field">
            To

            <input
              type="date"
              value={endDate}
              min={startDate}
              max={formatApiDate()}
              disabled={allDates}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          <label className="kv-fin-check">
            <input
              type="checkbox"
              checked={allDates}
              onChange={(event) => setAllDates(event.target.checked)}
            />
            All dates
          </label>
        </div>

        {loading ? (
          <div className="kv-fin-empty">
            <LoaderCircle size={34} className="kv-fin-spin" />
            <h3>Loading payments...</h3>
          </div>
        ) : error ? (
          <div className="kv-fin-empty">
            <TriangleAlert size={34} />
            <h3>Unable to load payments</h3>
            <p>{error}</p>
          </div>
        ) : !shopId || filtered.length === 0 ? (
          <div className="kv-fin-empty">
            <Wallet size={40} />
            <h3>No payments found</h3>
            <p>Received payments will appear here.</p>
          </div>
        ) : (
          <>
            <div className="kv-fin-table-wrapper">
              <table className="kv-fin-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Customer</th>
                    <th>Invoice</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Source</th>
                    <th>Date and time</th>
                    <th>Reference</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered
                    .slice(offset, offset + pageSize)
                    .map((payment) => (
                      <tr key={payment.id}>
                        <td>#{payment.id}</td>

                        <td>
                          {payment.customerName || "Walk-in customer"}
                        </td>

                        <td>
                          {payment.transactionId ? (
                            <button
                              className="kv-fin-link"
                              onClick={() =>
                                navigate(
                                  getBillDetailsRoute(
                                    payment.transactionId
                                  )
                                )
                              }
                            >
                              <ReceiptText size={14} />
                              {payment.invoiceNumber || "View bill"}
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="kv-fin-positive">
                          <strong>
                            {formatCurrency(payment.amount)}
                          </strong>
                        </td>

                        <td>
                          <span className="kv-fin-badge">
                            {formatEnumLabel(payment.paymentMethod)}
                          </span>
                        </td>

                        <td>
                          {payment.khataPayment
                            ? "Khata collection"
                            : "Bill payment"}
                        </td>

                        <td>
                          {formatDateTime(payment.paymentDate)}
                        </td>

                        <td>{payment.referenceNumber || "—"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="kv-fin-pagination">
              <span>{filtered.length} payment records</span>

              <div className="kv-fin-actions">
                <button
                  className="kv-fin-icon"
                  disabled={currentPage <= 1}
                  onClick={() => setPage(currentPage - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span>{currentPage} / {totalPages}</span>

                <button
                  className="kv-fin-icon"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}