import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  Wallet,
  Users,
  Search,
  RefreshCw,
  Clock,
  Eye,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import CollectPaymentModal from "../../components/khata/CollectPaymentModal";

import useShop from "../../hooks/useShop";

import {
  getPendingCustomers,
  getOverdueCustomers,
  getTotalPendingBalance,
} from "../../services/khataService";

import {
  formatCurrency,
  formatDate,
  getInitials,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";
import { getCustomerKhataRoute } from "../../constants/routes";

import "../../styles/finance.css";

export default function Khata() {
  const { shopId } = useShop();

  return (
    <KhataWorkspace
      key={shopId || "none"}
      shopId={shopId}
    />
  );
}

function KhataWorkspace({ shopId }) {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [overdueCustomers, setOverdueCustomers] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    setError("");

    if (!shopId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);

      try {
        const [pending, overdue, balance] = await Promise.all([
          getPendingCustomers(shopId),
          getOverdueCustomers(shopId),
          getTotalPendingBalance(shopId),
        ]);

        if (!active) return;

        setCustomers(pending || []);
        setOverdueCustomers(overdue || []);
        setTotalBalance(Number(balance || 0));
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load Digital Khata."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, refreshKey]);

  const overdueIds = useMemo(
    () =>
      new Set(
        overdueCustomers.map((customer) =>
          String(customer.customerId ?? customer.id)
        )
      ),
    [overdueCustomers]
  );

  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return customers
      .filter((customer) => {
        const id = String(customer.customerId ?? customer.id);

        const matchesSearch =
          !keyword ||
          [
            customer.customerName,
            customer.name,
            customer.phoneNumber,
          ].some((value) =>
            String(value || "").toLowerCase().includes(keyword)
          );

        const overdue = overdueIds.has(id);

        return (
          matchesSearch &&
          (filter === "ALL" ||
            (filter === "OVERDUE" && overdue) ||
            (filter === "PENDING" && !overdue))
        );
      })
      .sort(
        (a, b) =>
          Number(b.pendingBalance || 0) -
          Number(a.pendingBalance || 0)
      );
  }, [customers, search, filter, overdueIds]);

  const refresh = () => setRefreshKey((value) => value + 1);

  return (
    <div className="kv-fin-page">
      <PageHeader
        eyebrow="CUSTOMER CREDIT"
        title="Digital Khata"
        description="Manage outstanding balances and collect customer payments."
        actions={
          <button
            className="kv-fin-button kv-fin-button--secondary"
            disabled={loading}
            onClick={refresh}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        }
      />

      <div className="kv-fin-khata-stats">
        <div className="kv-fin-hero">
          <div className="kv-fin-info-line">
            <span>Total outstanding balance</span>
            <BookOpen size={25} />
          </div>

          <strong>
            {loading || error || !shopId
              ? "—"
              : formatCurrency(totalBalance)}
          </strong>

          <p>Total unpaid customer credit across your shop.</p>
        </div>

        <div className="kv-fin-stat">
          <div className="kv-fin-info-line">
            <span>Pending customers</span>
            <Users size={21} />
          </div>

          <strong>
            {loading || error ? "—" : customers.length}
          </strong>

          <small>Customers with outstanding credit</small>
        </div>

        <div className="kv-fin-stat">
          <div className="kv-fin-info-line">
            <span>Overdue customers</span>
            <Clock size={21} />
          </div>

          <strong className="kv-fin-negative">
            {loading || error ? "—" : overdueCustomers.length}
          </strong>

          <small>Customers with overdue payments</small>
        </div>
      </div>

      <section className="kv-fin-panel">
        <div className="kv-fin-panel-header">
          <div>
            <h2>Customer credit accounts</h2>
            <p>Review outstanding balances and payment due dates.</p>
          </div>
        </div>

        <div className="kv-fin-toolbar">
          <div className="kv-fin-search">
            <Search size={18} />

            <input
              value={search}
              placeholder="Search customer name or phone..."
              aria-label="Search customer credit accounts"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={filter}
            aria-label="Credit status filter"
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="ALL">All outstanding accounts</option>
            <option value="PENDING">Not overdue</option>
            <option value="OVERDUE">Overdue accounts</option>
          </select>
        </div>

        {loading ? (
          <div className="kv-fin-empty">
            <LoaderCircle size={35} className="kv-fin-spin" />
            <h3>Loading customer accounts...</h3>
          </div>
        ) : error ? (
          <div className="kv-fin-empty">
            <TriangleAlert size={35} />
            <h3>Unable to load accounts</h3>
            <p>{error}</p>

            <button className="kv-fin-button" onClick={refresh}>
              Retry
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="kv-fin-empty">
            <BookOpen size={42} />
            <h3>No outstanding accounts found</h3>
            <p>Customer credit from confirmed bills will appear here.</p>
          </div>
        ) : (
          <div className="kv-fin-table-wrapper">
            <table className="kv-fin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone number</th>
                  <th>Outstanding balance</th>
                  <th>Next due date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => {
                  const id = customer.customerId ?? customer.id;
                  const name = customer.customerName ?? customer.name;
                  const overdue = overdueIds.has(String(id));

                  return (
                    <tr key={id}>
                      <td>
                        <div className="kv-fin-customer">
                          <div className="kv-fin-avatar">
                            {getInitials(name || "Customer")}
                          </div>

                          <strong>{name}</strong>
                        </div>
                      </td>

                      <td>{customer.phoneNumber || "—"}</td>

                      <td>
                        <strong>
                          {formatCurrency(customer.pendingBalance)}
                        </strong>
                      </td>

                      <td>
                        {customer.nextDueDate
                          ? formatDate(customer.nextDueDate)
                          : "Not specified"}
                      </td>

                      <td>
                        <span
                          className={`kv-fin-badge ${
                            overdue
                              ? "kv-fin-badge--danger"
                              : "kv-fin-badge--warning"
                          }`}
                        >
                          {overdue ? "Overdue" : "Pending"}
                        </span>
                      </td>

                      <td>
                        <div className="kv-fin-actions">
                          <button
                            className="kv-fin-icon"
                            title="View customer ledger"
                            aria-label={`View ${name} ledger`}
                            onClick={() =>
                              navigate(getCustomerKhataRoute(id))
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            className="kv-fin-button"
                            disabled={Number(customer.pendingBalance) <= 0}
                            onClick={() => setSelectedCustomer(customer)}
                          >
                            <Wallet size={16} />
                            Collect
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedCustomer && (
        <CollectPaymentModal
          shopId={shopId}
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}