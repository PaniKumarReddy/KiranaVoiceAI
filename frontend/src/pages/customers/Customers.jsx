import {
  useState,
  useEffect,
  useMemo,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  UsersRound,
  UserRoundCheck,
  UserRoundPlus,
  Search,
  BookOpen,
  Wallet,
  Eye,
  Pencil,
  Trash2,
  Power,
  ReceiptText,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/dashboard/StatCard";

import CustomerForm from "../../components/customers/CustomerForm";
import CustomerDetails from "../../components/customers/CustomerDetails";

import useShop from "../../hooks/useShop";

import {
  getAllCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
} from "../../services/customerService";

import {
  formatCurrency,
  formatNumber,
  formatPhoneNumber,
  getInitials,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import {
  ROUTES,
  getCustomerKhataRoute,
} from "../../constants/routes";

import "../../styles/customers.css";

export default function Customers() {
  const navigate = useNavigate();

  const { shopId } = useShop();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [customers, setCustomers] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [balanceFilter, setBalanceFilter] =
    useState("ALL");

  const [sort, setSort] = useState("NAME_ASC");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [modal, setModal] = useState(null);

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  useEffect(() => {
    if (!shopId) {
      setCustomers([]);
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      setCustomers([]);

      try {
        const data = await getAllCustomers(shopId);

        if (active) {
          setCustomers(data || []);
        }
      } catch (requestError) {
        if (active) {
          setError(
            getErrorMessage(
              requestError,
              "Unable to load customers."
            )
          );
        }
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
  }, [shopId, refreshKey]);

  useEffect(() => {
    if (
      shopId &&
      searchParams.get("action") === "create"
    ) {
      setModal({
        type: "form",
        shopId,
        customer: null,
      });

      const updated = new URLSearchParams(searchParams);

      updated.delete("action");

      setSearchParams(updated, { replace: true });
    }
  }, [shopId, searchParams, setSearchParams]);

  const summary = useMemo(() => {
    return customers.reduce(
      (result, customer) => {
        const balance =
          Number(customer.pendingBalance) || 0;

        result.total += 1;

        if (customer.active) {
          result.active += 1;
        }

        if (balance > 0) {
          result.creditCustomers += 1;
          result.outstanding += balance;
        }

        return result;
      },
      {
        total: 0,
        active: 0,
        creditCustomers: 0,
        outstanding: 0,
      }
    );
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return customers
      .filter((customer) => {
        const matchesSearch =
          !keyword ||
          [
            customer.name,
            customer.phoneNumber,
            customer.email,
            customer.address,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        const matchesStatus =
          status === "ALL" ||
          (status === "ACTIVE" && customer.active) ||
          (status === "INACTIVE" && !customer.active);

        const balance =
          Number(customer.pendingBalance) || 0;

        const matchesBalance =
          balanceFilter === "ALL" ||
          (balanceFilter === "PENDING" && balance > 0) ||
          (balanceFilter === "CLEAR" && balance <= 0);

        return (
          matchesSearch &&
          matchesStatus &&
          matchesBalance
        );
      })
      .sort((first, second) => {
        switch (sort) {
          case "NAME_DESC":
            return second.name.localeCompare(first.name);

          case "PURCHASE_DESC":
            return (
              Number(second.totalPurchases || 0) -
              Number(first.totalPurchases || 0)
            );

          case "BALANCE_DESC":
            return (
              Number(second.pendingBalance || 0) -
              Number(first.pendingBalance || 0)
            );

          case "NEWEST":
            return (
              new Date(second.createdAt).getTime() -
              new Date(first.createdAt).getTime()
            );

          default:
            return first.name.localeCompare(second.name);
        }
      });
  }, [
    customers,
    search,
    status,
    balanceFilter,
    sort,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex =
    (currentPage - 1) * pageSize;

  const visibleCustomers =
    filteredCustomers.slice(
      startIndex,
      startIndex + pageSize
    );

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setBalanceFilter("ALL");
    setSort("NAME_ASC");
    setPage(1);
  };

  const openCreate = () => {
    setModal({
      type: "form",
      shopId,
      customer: null,
    });
  };

  const openEdit = (customer) => {
    setModal({
      type: "form",
      shopId,
      customer,
    });
  };

  const openDetails = (customer) => {
    setModal({
      type: "details",
      shopId,
      customer,
    });
  };

  const closeModal = () => {
    setModal(null);
  };

  const saveCustomer = async (payload) => {
    if (!shopId || modal?.shopId !== shopId) {
      throw new Error(
        "The selected shop has changed."
      );
    }

    if (modal.customer) {
      await updateCustomer(
        shopId,
        modal.customer.id,
        payload
      );

      toast.success("Customer updated successfully.");
    } else {
      await createCustomer(shopId, payload);

      toast.success("Customer added successfully.");
    }

    closeModal();
    refresh();
  };

  const toggleStatus = async (customer) => {
    if (busyId !== null) return;

    const nextStatus = !customer.active;

    if (
      !window.confirm(
        `${nextStatus ? "Activate" : "Deactivate"} "${customer.name}"?`
      )
    ) {
      return;
    }

    setBusyId(customer.id);

    try {
      await updateCustomerStatus(
        shopId,
        customer.id,
        nextStatus
      );

      toast.success(
        nextStatus
          ? "Customer activated."
          : "Customer deactivated."
      );

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to change customer status."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const removeCustomer = async (customer) => {
    if (busyId !== null) return;

    if (Number(customer.pendingBalance) > 0) {
      toast.error(
        "Collect the pending balance before removing this customer."
      );

      return;
    }

    if (
      !window.confirm(
        `Remove "${customer.name}" from active customers? Existing transaction history will be retained.`
      )
    ) {
      return;
    }

    setBusyId(customer.id);

    try {
      await deleteCustomer(shopId, customer.id);

      toast.success(
        "Customer removed from active customers."
      );

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to remove customer."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="kv-catalog-page kv-customers-page">
      <PageHeader
        eyebrow="BUSINESS MANAGEMENT"
        title="Customers"
        description="Manage customer relationships, purchases and outstanding payments."
        actions={
          <button
            type="button"
            className="kv-catalog-button"
            onClick={openCreate}
            disabled={!shopId || loading}
          >
            <UserRoundPlus size={18} />

            Add customer
          </button>
        }
      />

      {!shopId ? (
        <div className="kv-catalog-panel kv-catalog-empty">
          <UsersRound size={36} />

          <strong>No shop selected</strong>

          <p>Select a shop to manage customers.</p>
        </div>
      ) : (
        <>
          <div className="kv-catalog-stats">
            <StatCard
              title="Total customers"
              value={
                loading
                  ? "—"
                  : formatNumber(summary.total)
              }
              icon={UsersRound}
              variant="primary"
              description="All registered customers"
              onClick={clearFilters}
            />

            <StatCard
              title="Active customers"
              value={
                loading
                  ? "—"
                  : formatNumber(summary.active)
              }
              icon={UserRoundCheck}
              description="Available for billing"
              onClick={() => {
                clearFilters();
                setStatus("ACTIVE");
              }}
            />

            <StatCard
              title="Customers with credit"
              value={
                loading
                  ? "—"
                  : formatNumber(summary.creditCustomers)
              }
              icon={BookOpen}
              description="Customers with pending balances"
              onClick={() => {
                clearFilters();
                setBalanceFilter("PENDING");
              }}
            />

            <StatCard
              title="Outstanding balance"
              value={
                loading
                  ? "—"
                  : formatCurrency(summary.outstanding)
              }
              icon={Wallet}
              valueColor="warning"
              description="Total customer credit pending"
              onClick={() => {
                clearFilters();
                setBalanceFilter("PENDING");
              }}
            />
          </div>

          <section className="kv-catalog-panel">
            <div className="kv-catalog-panel__header">
              <div>
                <h2>Customer directory</h2>

                <p>
                  Search and manage your registered customers.
                </p>
              </div>

              <button
                type="button"
                className="kv-catalog-icon"
                onClick={refresh}
                disabled={loading}
                aria-label="Refresh customers"
                title="Refresh customers"
              >
                <RefreshCw
                  size={18}
                  className={
                    loading ? "kv-catalog-spin" : ""
                  }
                />
              </button>
            </div>

            <div className="kv-catalog-toolbar">
              <div className="kv-catalog-search">
                <Search size={18} />

                <input
                  value={search}
                  onChange={(event) =>
                    changeFilter(
                      setSearch,
                      event.target.value
                    )
                  }
                  placeholder="Search name, mobile, email..."
                  aria-label="Search customers"
                />
              </div>

              <select
                value={status}
                onChange={(event) =>
                  changeFilter(
                    setStatus,
                    event.target.value
                  )
                }
                aria-label="Filter customer status"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              <select
                value={balanceFilter}
                onChange={(event) =>
                  changeFilter(
                    setBalanceFilter,
                    event.target.value
                  )
                }
                aria-label="Filter customer balance"
              >
                <option value="ALL">All balances</option>
                <option value="PENDING">Pending credit</option>
                <option value="CLEAR">No pending credit</option>
              </select>

              <select
                value={sort}
                onChange={(event) =>
                  changeFilter(
                    setSort,
                    event.target.value
                  )
                }
                aria-label="Sort customers"
              >
                <option value="NAME_ASC">Name: A–Z</option>
                <option value="NAME_DESC">Name: Z–A</option>
                <option value="PURCHASE_DESC">
                  Highest purchases
                </option>
                <option value="BALANCE_DESC">
                  Highest pending balance
                </option>
                <option value="NEWEST">
                  Newest customers
                </option>
              </select>

              <button
                type="button"
                className="kv-catalog-button kv-catalog-button--secondary"
                onClick={clearFilters}
              >
                Reset
              </button>
            </div>

            {loading ? (
              <div className="kv-catalog-empty" role="status">
                <LoaderCircle
                  size={32}
                  className="kv-catalog-spin"
                />

                <strong>Loading customers...</strong>
              </div>
            ) : error ? (
              <div className="kv-catalog-empty">
                <TriangleAlert size={34} />

                <strong>Unable to load customers</strong>

                <p>{error}</p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={refresh}
                >
                  Retry
                </button>
              </div>
            ) : visibleCustomers.length === 0 ? (
              <div className="kv-catalog-empty">
                <UsersRound size={40} />

                <strong>
                  {customers.length === 0
                    ? "No customers registered"
                    : "No matching customers"}
                </strong>

                <p>
                  {customers.length === 0
                    ? "Add your first customer to start tracking purchases and credit."
                    : "Try changing your search or filters."}
                </p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={
                    customers.length === 0
                      ? openCreate
                      : clearFilters
                  }
                >
                  {customers.length === 0
                    ? "Add customer"
                    : "Clear filters"}
                </button>
              </div>
            ) : (
              <>
                <div className="kv-catalog-table-wrapper">
                  <table className="kv-catalog-table kv-customers-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Mobile number</th>
                        <th>Transactions</th>
                        <th>Total purchases</th>
                        <th>Pending balance</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleCustomers.map((customer) => (
                        <tr key={customer.id}>
                          <td>
                            <div className="kv-customer-identity">
                              <div className="kv-customer-avatar">
                                {getInitials(customer.name)}
                              </div>

                              <div className="kv-catalog-grow">
                                <button
                                  type="button"
                                  className="kv-customer-link"
                                  onClick={() =>
                                    openDetails(customer)
                                  }
                                >
                                  {customer.name}
                                </button>

                                <small>
                                  {customer.email || "No email"}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            {customer.phoneNumber
                              ? formatPhoneNumber(
                                  customer.phoneNumber
                                )
                              : "—"}
                          </td>

                          <td>
                            {formatNumber(
                              customer.totalTransactions
                            )}
                          </td>

                          <td>
                            <strong>
                              {formatCurrency(
                                customer.totalPurchases
                              )}
                            </strong>
                          </td>

                          <td>
                            <strong
                              className={
                                Number(customer.pendingBalance) > 0
                                  ? "text-warning"
                                  : "text-success"
                              }
                            >
                              {formatCurrency(
                                customer.pendingBalance
                              )}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`kv-catalog-status ${
                                customer.active
                                  ? "kv-catalog-status--active"
                                  : "kv-catalog-status--inactive"
                              }`}
                            >
                              {customer.active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>

                          <td>
                            <div className="kv-catalog-row-actions">
                              <button
                                type="button"
                                className="kv-catalog-icon"
                                title="View customer profile"
                                aria-label={`View ${customer.name}`}
                                onClick={() =>
                                  openDetails(customer)
                                }
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                type="button"
                                className="kv-catalog-icon"
                                title="Edit customer"
                                aria-label={`Edit ${customer.name}`}
                                disabled={busyId !== null}
                                onClick={() =>
                                  openEdit(customer)
                                }
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="kv-catalog-icon"
                                title="View Digital Khata"
                                aria-label={`View khata for ${customer.name}`}
                                onClick={() =>
                                  navigate(
                                    getCustomerKhataRoute(
                                      customer.id
                                    )
                                  )
                                }
                              >
                                <BookOpen size={16} />
                              </button>

                              <button
                                type="button"
                                className="kv-catalog-icon"
                                title="Create customer bill"
                                aria-label={`Create bill for ${customer.name}`}
                                disabled={!customer.active}
                                onClick={() =>
                                  navigate(
                                    `${ROUTES.CREATE_BILL}?customerId=${customer.id}`
                                  )
                                }
                              >
                                <ReceiptText size={16} />
                              </button>

                              <button
                                type="button"
                                className="kv-catalog-icon"
                                title={
                                  customer.active
                                    ? "Deactivate customer"
                                    : "Activate customer"
                                }
                                aria-label={`Change status of ${customer.name}`}
                                disabled={busyId !== null}
                                onClick={() =>
                                  toggleStatus(customer)
                                }
                              >
                                <Power size={15} />
                              </button>

                              {customer.active && (
                                <button
                                  type="button"
                                  className="kv-catalog-icon kv-catalog-icon--danger"
                                  title="Remove customer"
                                  aria-label={`Remove ${customer.name}`}
                                  disabled={busyId !== null}
                                  onClick={() =>
                                    removeCustomer(customer)
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="kv-catalog-pagination">
                  <span>
                    Showing {startIndex + 1}–
                    {Math.min(
                      startIndex + pageSize,
                      filteredCustomers.length
                    )}{" "}
                    of {filteredCustomers.length} customers
                  </span>

                  <div className="kv-catalog-actions">
                    <select
                      value={pageSize}
                      onChange={(event) =>
                        changeFilter(
                          setPageSize,
                          Number(event.target.value)
                        )
                      }
                      aria-label="Customers per page"
                    >
                      {[10, 20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                          {size} per page
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="kv-catalog-icon"
                      disabled={currentPage <= 1}
                      onClick={() =>
                        setPage(currentPage - 1)
                      }
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <span>
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      className="kv-catalog-icon"
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        setPage(currentPage + 1)
                      }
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

      {modal?.type === "form" &&
        modal.shopId === shopId && (
          <CustomerForm
            key={`${shopId}-${modal.customer?.id || "new"}`}
            customer={modal.customer}
            onSave={saveCustomer}
            onClose={closeModal}
          />
        )}

      {modal?.type === "details" &&
        modal.shopId === shopId && (
          <CustomerDetails
            key={`${shopId}-${modal.customer.id}`}
            shopId={shopId}
            customerId={modal.customer.id}
            onClose={closeModal}
          />
        )}
    </div>
  );
}