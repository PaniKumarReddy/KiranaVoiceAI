import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ReceiptText,
  Plus,
  Search,
  Wallet,
  BookOpen,
  IndianRupee,
  RefreshCw,
  Eye,
  LoaderCircle,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/dashboard/StatCard";

import useShop from "../../hooks/useShop";

import {
  getBillsByDate,
  getAllBills,
} from "../../services/billingService";

import {
  formatApiDate,
  formatCurrency,
  formatDate,
  formatEnumLabel,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import {
  ROUTES,
  getBillDetailsRoute,
} from "../../constants/routes";

import "../../styles/billing.css";

export default function Billing() {
  const navigate = useNavigate();
  const { shopId } = useShop();

  const [bills, setBills] = useState([]);
  const [date, setDate] = useState(formatApiDate());
  const [allDates, setAllDates] = useState(false);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [billStatus, setBillStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const pageSize = 10;

  useEffect(() => {
    let active = true;

    setBills([]);
    setPage(1);
    setError("");

    if (!shopId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);

      try {
        const data = allDates
          ? await getAllBills(shopId)
          : await getBillsByDate(shopId, date);

        if (active) {
          setBills(data || []);
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load transactions.")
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
  }, [shopId, date, allDates, refreshKey]);

  const summary = useMemo(() => {
    return bills
      .filter((bill) => bill.transactionStatus === "CONFIRMED")
      .reduce(
        (result, bill) => {
          result.sales += Number(bill.totalAmount || 0);
          result.paid += Number(bill.paidAmount || 0);
          result.pending += Number(bill.pendingAmount || 0);
          result.count += 1;

          return result;
        },
        {
          sales: 0,
          paid: 0,
          pending: 0,
          count: 0,
        }
      );
  }, [bills]);

  const filteredBills = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return bills
      .filter((bill) => {
        const matchesSearch =
          !keyword ||
          [
            bill.invoiceNumber,
            bill.customerName,
            bill.customerPhoneNumber,
            bill.customerName || "Walk-in customer",
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        const matchesPayment =
          paymentStatus === "ALL" ||
          bill.paymentStatus === paymentStatus;

        const matchesStatus =
          billStatus === "ALL" ||
          bill.transactionStatus === billStatus;

        return (
          matchesSearch &&
          matchesPayment &&
          matchesStatus
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [bills, search, paymentStatus, billStatus]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBills.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * pageSize;

  const visibleBills = filteredBills.slice(
    startIndex,
    startIndex + pageSize
  );

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setPaymentStatus("ALL");
    setBillStatus("ALL");
    setPage(1);
  };

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const paymentClass = (status) => {
    if (status === "PAID") return "kv-bill-badge--success";
    if (status === "UNPAID") return "kv-bill-badge--danger";

    return "kv-bill-badge--warning";
  };

  return (
    <div className="kv-billing-page">
      <PageHeader
        eyebrow="SALES MANAGEMENT"
        title="Daily transactions"
        description="Manage customer bills, sales and outstanding payments."
        actions={
          <button
            type="button"
            className="kv-bill-button"
            disabled={!shopId}
            onClick={() => navigate(ROUTES.CREATE_BILL)}
          >
            <Plus size={19} />
            Create bill
          </button>
        }
      />

      {!shopId ? (
        <div className="kv-bill-panel kv-bill-empty">
          <ReceiptText size={38} />
          <h3>No shop selected</h3>
          <p>Select a shop to manage transactions.</p>
        </div>
      ) : (
        <>
          <div className="kv-bill-stats">
            <StatCard
              title="Total sales"
              value={
                loading || error
                  ? "—"
                  : formatCurrency(summary.sales)
              }
              icon={IndianRupee}
              variant="primary"
              description="Confirmed sales in selected period"
            />

            <StatCard
              title="Confirmed bills"
              value={
                loading || error ? "—" : summary.count
              }
              icon={ReceiptText}
              description="Successfully confirmed transactions"
            />

            <StatCard
              title="Amount paid on bills"
              value={
                loading || error
                  ? "—"
                  : formatCurrency(summary.paid)
              }
              icon={Wallet}
              description="Payments applied to selected bills"
            />

            <StatCard
              title="Pending credit"
              value={
                loading || error
                  ? "—"
                  : formatCurrency(summary.pending)
              }
              icon={BookOpen}
              valueColor="warning"
              description="Outstanding amount on selected bills"
            />
          </div>

          <section className="kv-bill-panel">
            <div className="kv-bill-panel-header">
              <div>
                <h2>Transaction history</h2>
                <p>View and manage your customer invoices.</p>
              </div>

              <button
                type="button"
                className="kv-bill-icon"
                disabled={loading}
                onClick={refresh}
                title="Refresh transactions"
                aria-label="Refresh transactions"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "kv-bill-spin" : ""}
                />
              </button>
            </div>

            <div className="kv-bill-toolbar">
              <div className="kv-bill-search">
                <Search size={18} />

                <input
                  value={search}
                  onChange={(event) =>
                    changeFilter(setSearch, event.target.value)
                  }
                  placeholder="Search invoice or customer..."
                  aria-label="Search transactions"
                />
              </div>

              <input
                type="date"
                value={date}
                max={formatApiDate()}
                disabled={allDates}
                aria-label="Transaction date"
                onChange={(event) => {
                  if (event.target.value) {
                    setDate(event.target.value);
                  }
                }}
              />

              <label className="kv-bill-check">
                <input
                  type="checkbox"
                  checked={allDates}
                  onChange={(event) =>
                    setAllDates(event.target.checked)
                  }
                />
                All dates
              </label>

              <select
                value={paymentStatus}
                aria-label="Payment status"
                onChange={(event) =>
                  changeFilter(
                    setPaymentStatus,
                    event.target.value
                  )
                }
              >
                <option value="ALL">All payments</option>
                <option value="PAID">Paid</option>
                <option value="PARTIALLY_PAID">
                  Partially paid
                </option>
                <option value="UNPAID">Unpaid</option>
              </select>

              <select
                value={billStatus}
                aria-label="Bill status"
                onChange={(event) =>
                  changeFilter(setBillStatus, event.target.value)
                }
              >
                <option value="ALL">All bill statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="PENDING_CONFIRMATION">
                  Pending confirmation
                </option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              <button
                type="button"
                className="kv-bill-button kv-bill-button--secondary"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            {loading ? (
              <div className="kv-bill-empty" role="status">
                <LoaderCircle
                  size={34}
                  className="kv-bill-spin"
                />
                <h3>Loading transactions...</h3>
              </div>
            ) : error ? (
              <div className="kv-bill-empty">
                <TriangleAlert size={36} />
                <h3>Unable to load transactions</h3>
                <p>{error}</p>

                <button
                  className="kv-bill-button"
                  onClick={refresh}
                >
                  Retry
                </button>
              </div>
            ) : visibleBills.length === 0 ? (
              <div className="kv-bill-empty">
                <ReceiptText size={42} />

                <h3>No transactions found</h3>

                <p>
                  Create a new bill or change your filters.
                </p>

                <button
                  className="kv-bill-button"
                  onClick={() => navigate(ROUTES.CREATE_BILL)}
                >
                  <Plus size={17} />
                  Create bill
                </button>
              </div>
            ) : (
              <>
                <div className="kv-bill-table-wrapper">
                  <table className="kv-bill-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total amount</th>
                        <th>Paid amount</th>
                        <th>Pending</th>
                        <th>Payment status</th>
                        <th>Bill status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleBills.map((bill) => (
                        <tr key={bill.id}>
                          <td>
                            <button
                              className="kv-bill-link"
                              onClick={() =>
                                navigate(
                                  getBillDetailsRoute(bill.id)
                                )
                              }
                            >
                              {bill.invoiceNumber}
                            </button>
                          </td>

                          <td>
                            {bill.customerName || "Walk-in customer"}
                          </td>

                          <td>{formatDate(bill.transactionDate)}</td>

                          <td>
                            <strong>
                              {formatCurrency(bill.totalAmount)}
                            </strong>
                          </td>

                          <td>{formatCurrency(bill.paidAmount)}</td>

                          <td
                            className={
                              Number(bill.pendingAmount) > 0
                                ? "text-warning"
                                : "text-success"
                            }
                          >
                            {formatCurrency(bill.pendingAmount)}
                          </td>

                          <td>
                            <span
                              className={`kv-bill-badge ${paymentClass(
                                bill.paymentStatus
                              )}`}
                            >
                              {formatEnumLabel(bill.paymentStatus)}
                            </span>
                          </td>

                          <td>
                            <span className="kv-bill-badge">
                              {formatEnumLabel(
                                bill.transactionStatus
                              )}
                            </span>
                          </td>

                          <td>
                            <button
                              className="kv-bill-icon"
                              title="View bill"
                              aria-label={`View ${bill.invoiceNumber}`}
                              onClick={() =>
                                navigate(
                                  getBillDetailsRoute(bill.id)
                                )
                              }
                            >
                              <Eye size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="kv-bill-pagination">
                  <span>
                    Showing {startIndex + 1}–
                    {Math.min(
                      startIndex + pageSize,
                      filteredBills.length
                    )}{" "}
                    of {filteredBills.length} transactions
                  </span>

                  <div className="kv-bill-actions">
                    <button
                      className="kv-bill-icon"
                      disabled={currentPage <= 1}
                      onClick={() => setPage(currentPage - 1)}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <span>
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      className="kv-bill-icon"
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
        </>
      )}
    </div>
  );
}