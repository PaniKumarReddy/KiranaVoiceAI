import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Wallet,
  CalendarDays,
  CalendarRange,
  Receipt,
  Plus,
  Search,
  Download,
  RefreshCw,
  Pencil,
  Trash2,
  LoaderCircle,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
  Mic,
  Zap,
  Truck,
  Store,
  Users,
  Wifi,
  Wrench,
  Droplets,
  ShoppingBag,
  Megaphone,
} from "lucide-react";

import {
  startOfWeek,
  startOfMonth,
  subDays,
} from "date-fns";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";

import ExpenseModal from "../../components/expenses/ExpenseModal";

import ExpenseCategoryChart from "../../components/expenses/ExpenseCategoryChart";

import useShop from "../../hooks/useShop";

import {
  getAllExpenses,
  deleteExpense,
} from "../../services/expenseService";

import {
  EXPENSE_CATEGORY_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../../constants/enums";

import {
  formatCurrency,
  formatApiDate,
  formatDate,
  formatEnumLabel,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import "../../styles/expenses.css";

const CATEGORY_ICONS = {
  RENT: Store,
  ELECTRICITY: Zap,
  WATER: Droplets,
  SALARY: Users,
  TRANSPORT: Truck,
  PACKAGING: ShoppingBag,
  MAINTENANCE: Wrench,
  INTERNET: Wifi,
  MARKETING: Megaphone,
  OTHER: Receipt,
};

const DATE_FILTERS = [
  { value: "ALL", label: "All dates" },
  { value: "TODAY", label: "Today" },
  { value: "YESTERDAY", label: "Yesterday" },
  { value: "THIS_WEEK", label: "This week" },
  { value: "THIS_MONTH", label: "This month" },
  { value: "CUSTOM", label: "Custom range" },
];

function sumExpenses(expenses) {
  return expenses.reduce(
    (sum, expense) =>
      sum + Number(expense.amount || 0),
    0
  );
}

function getDateRange(filter, startDate, endDate) {
  const now = new Date();
  const today = formatApiDate(now);

  switch (filter) {
    case "TODAY":
      return [today, today];

    case "YESTERDAY": {
      const yesterday = formatApiDate(
        subDays(now, 1)
      );

      return [yesterday, yesterday];
    }

    case "THIS_WEEK":
      return [
        formatApiDate(
          startOfWeek(now, { weekStartsOn: 1 })
        ),
        today,
      ];

    case "THIS_MONTH":
      return [
        formatApiDate(startOfMonth(now)),
        today,
      ];

    case "CUSTOM":
      return [startDate, endDate];

    default:
      return [null, null];
  }
}

function csvCell(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export default function Expenses() {
  const { shopId } = useShop();

  return (
    <ExpenseWorkspace
      key={shopId || "none"}
      shopId={shopId}
    />
  );
}

function ExpenseWorkspace({ shopId }) {
  const [expenses, setExpenses] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [paymentMethod, setPaymentMethod] =
    useState("ALL");

  const [dateFilter, setDateFilter] =
    useState("THIS_MONTH");

  const [startDate, setStartDate] = useState(
    formatApiDate(startOfMonth(new Date()))
  );

  const [endDate, setEndDate] = useState(
    formatApiDate()
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [editingExpense, setEditingExpense] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [page, setPage] = useState(1);

  const deleteLock = useRef(false);

  const pageSize = 10;

  const refresh = () =>
    setRefreshKey((previous) => previous + 1);

  useEffect(() => {
    let active = true;

    setError("");

    if (!shopId) {
      setLoading(false);
      return;
    }

    const loadExpenses = async () => {
      setLoading(true);

      try {
        const data = await getAllExpenses(shopId);

        if (active) {
          setExpenses(
            Array.isArray(data) ? data : []
          );
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(
              err,
              "Unable to load expenses."
            )
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadExpenses();

    return () => {
      active = false;
    };
  }, [shopId, refreshKey]);

  const today = formatApiDate();

  const weekStart = formatApiDate(
    startOfWeek(new Date(), {
      weekStartsOn: 1,
    })
  );

  const monthStart = formatApiDate(
    startOfMonth(new Date())
  );

  const statistics = useMemo(() => {
    const todayExpenses = expenses.filter(
      (expense) => expense.expenseDate === today
    );

    const weekExpenses = expenses.filter(
      (expense) =>
        expense.expenseDate >= weekStart &&
        expense.expenseDate <= today
    );

    const monthExpenses = expenses.filter(
      (expense) =>
        expense.expenseDate >= monthStart &&
        expense.expenseDate <= today
    );

    return {
      today: sumExpenses(todayExpenses),
      week: sumExpenses(weekExpenses),
      month: sumExpenses(monthExpenses),
      count: monthExpenses.length,
    };
  }, [expenses, today, weekStart, monthStart]);

  const invalidDateRange =
    dateFilter === "CUSTOM" &&
    (
      !startDate ||
      !endDate ||
      startDate > endDate ||
      endDate > today
    );

  const filteredExpenses = useMemo(() => {
    if (invalidDateRange) return [];

    const keyword = search.trim().toLowerCase();

    const [from, to] = getDateRange(
      dateFilter,
      startDate,
      endDate
    );

    return expenses
      .filter((expense) => {
        const matchesSearch =
          !keyword ||
          [
            expense.title,
            expense.description,
            expense.category,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        const matchesCategory =
          category === "ALL" ||
          expense.category === category;

        const matchesPayment =
          paymentMethod === "ALL" ||
          (
            paymentMethod === "UNSPECIFIED" &&
            !expense.paymentMethod
          ) ||
          expense.paymentMethod === paymentMethod;

        const matchesDate =
          (!from || expense.expenseDate >= from) &&
          (!to || expense.expenseDate <= to);

        return (
          matchesSearch &&
          matchesCategory &&
          matchesPayment &&
          matchesDate
        );
      })
      .sort((a, b) => {
        const dateComparison = String(
          b.expenseDate
        ).localeCompare(String(a.expenseDate));

        return (
          dateComparison ||
          String(b.createdAt || "").localeCompare(
            String(a.createdAt || "")
          )
        );
      });
  }, [
    expenses,
    search,
    category,
    paymentMethod,
    dateFilter,
    startDate,
    endDate,
    invalidDateRange,
  ]);

  const filteredTotal = sumExpenses(
    filteredExpenses
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredExpenses.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const offset = (currentPage - 1) * pageSize;

  const openAddModal = () => {
    setEditingExpense(null);
    setModalOpen(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const closeModal = () => {
    setEditingExpense(null);
    setModalOpen(false);
  };

  const openDeleteModal = (expense) => {
    setDeleteError("");
    setDeleteTarget(expense);
  };

  const handleDelete = async () => {
    if (
      !deleteTarget ||
      deleteLock.current ||
      !shopId
    ) {
      return;
    }

    deleteLock.current = true;
    setDeleting(true);
    setDeleteError("");

    try {
      await deleteExpense(
        shopId,
        deleteTarget.id
      );

      toast.success(
        "Expense deleted successfully."
      );

      setDeleteTarget(null);
      refresh();
    } catch (err) {
      setDeleteError(
        getErrorMessage(
          err,
          "Unable to delete expense."
        )
      );

      refresh();
    } finally {
      deleteLock.current = false;
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setPaymentMethod("ALL");
    setDateFilter("THIS_MONTH");
    setPage(1);
  };

  const exportExpenses = () => {
    const headers = [
      "Expense ID",
      "Title",
      "Category",
      "Amount",
      "Payment Method",
      "Expense Date",
      "Description",
      "Source",
    ];

    const rows = filteredExpenses.map(
      (expense) => [
        expense.id,
        expense.title,
        EXPENSE_CATEGORY_LABELS[
          expense.category
        ] || expense.category,
        expense.amount,
        PAYMENT_METHOD_LABELS[
          expense.paymentMethod
        ] || expense.paymentMethod || "",
        expense.expenseDate,
        expense.description || "",
        expense.voiceGenerated
          ? "Voice"
          : "Manual",
      ]
    );

    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `kiranavoice-expenses-${today}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  };

  const summaryCards = [
    {
      label: "Today's expenses",
      value: formatCurrency(statistics.today),
      icon: Wallet,
      description: "Total expenses recorded today",
      primary: true,
      filter: "TODAY",
    },
    {
      label: "This week's expenses",
      value: formatCurrency(statistics.week),
      icon: CalendarDays,
      description: "Monday to today",
      filter: "THIS_WEEK",
    },
    {
      label: "This month's expenses",
      value: formatCurrency(statistics.month),
      icon: CalendarRange,
      description: "Current calendar month",
      filter: "THIS_MONTH",
    },
    {
      label: "Expense records",
      value: statistics.count,
      icon: Receipt,
      description: "Records created for this month",
      filter: "THIS_MONTH",
    },
  ];

  const periodLabel =
    DATE_FILTERS.find(
      (item) => item.value === dateFilter
    )?.label || "Selected period";

  return (
    <div className="kv-exp-page">
      <PageHeader
        eyebrow="FINANCIAL MANAGEMENT"
        title="Expenses"
        description="Track business expenses and understand your actual profitability."
        actions={
          <div className="kv-exp-actions">
            <button
              className="kv-exp-button kv-exp-button--secondary"
              disabled={
                loading ||
                Boolean(error) ||
                filteredExpenses.length === 0
              }
              onClick={exportExpenses}
            >
              <Download size={17} />
              Export
            </button>

            <button
              className="kv-exp-button"
              disabled={!shopId || loading}
              onClick={openAddModal}
            >
              <Plus size={19} />
              Add expense
            </button>
          </div>
        }
      />

      <div className="kv-exp-stats">
        {summaryCards.map(
          ({
            label,
            value,
            icon: Icon,
            description,
            primary,
            filter,
          }) => (
            <button
              type="button"
              key={label}
              className={`kv-exp-stat ${
                primary
                  ? "kv-exp-stat--primary"
                  : ""
              }`}
              disabled={
                loading ||
                Boolean(error) ||
                !shopId
              }
              onClick={() => {
                setDateFilter(filter);
                setPage(1);
              }}
            >
              <div className="kv-exp-stat-heading">
                <span>{label}</span>

                <Icon size={21} />
              </div>

              <strong>
                {loading || error || !shopId
                  ? "—"
                  : value}
              </strong>

              <small>{description}</small>
            </button>
          )
        )}
      </div>

      <div className="kv-exp-information">
        <div className="kv-exp-information-icon">
          <Wallet size={23} />
        </div>

        <div>
          <strong>
            Understand your real business profit
          </strong>

          <p>
            Operating expenses are deducted from
            gross profit to calculate your net
            operating profit.
          </p>
        </div>
      </div>

      <section className="kv-exp-panel">
        <div className="kv-exp-panel-header">
          <div>
            <h2>Expense filters</h2>

            <p>
              Filter your expense history and
              category summary.
            </p>
          </div>

          <button
            className="kv-exp-link"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        </div>

        <div className="kv-exp-toolbar">
          <div className="kv-exp-search">
            <Search size={18} />

            <input
              value={search}
              aria-label="Search expenses"
              placeholder="Search expenses..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            value={category}
            aria-label="Expense category"
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">
              All categories
            </option>

            {Object.entries(
              EXPENSE_CATEGORY_LABELS
            ).map(([value, label]) => (
              <option
                key={value}
                value={value}
              >
                {label}
              </option>
            ))}
          </select>

          <select
            value={paymentMethod}
            aria-label="Payment method"
            onChange={(event) => {
              setPaymentMethod(event.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">
              All payment methods
            </option>

            <option value="UNSPECIFIED">
              Not specified
            </option>

            {Object.entries(
              PAYMENT_METHOD_LABELS
            )
              .filter(([value]) => value !== "CREDIT")
              .map(([value, label]) => (
                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>
              ))}
          </select>

          <select
            value={dateFilter}
            aria-label="Expense date filter"
            onChange={(event) => {
              setDateFilter(event.target.value);
              setPage(1);
            }}
          >
            {DATE_FILTERS.map((item) => (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {dateFilter === "CUSTOM" && (
          <div className="kv-exp-date-range">
            <label className="kv-exp-field">
              Start date

              <input
                type="date"
                value={startDate}
                max={today}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setPage(1);
                }}
              />
            </label>

            <label className="kv-exp-field">
              End date

              <input
                type="date"
                value={endDate}
                min={startDate}
                max={today}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
        )}

        {invalidDateRange && (
          <div className="kv-exp-error">
            <TriangleAlert size={18} />

            Select a valid expense date range.
          </div>
        )}
      </section>

      {!error && !invalidDateRange && shopId && (
        <ExpenseCategoryChart
          expenses={filteredExpenses}
          loading={loading}
          periodLabel={`${periodLabel} · Matching filters`}
        />
      )}

      <section className="kv-exp-panel">
        <div className="kv-exp-panel-header">
          <div>
            <h2>Expense history</h2>

            <p>
              Manage and review recorded expenses.
            </p>
          </div>

          <button
            className="kv-exp-icon-button"
            aria-label="Refresh expenses"
            disabled={loading}
            onClick={refresh}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {!loading &&
          !error &&
          !invalidDateRange &&
          shopId && (
            <div className="kv-exp-filtered-summary">
              <span>
                {filteredExpenses.length} matching
                expenses
              </span>

              <strong>
                Total: {formatCurrency(filteredTotal)}
              </strong>
            </div>
          )}

        {loading ? (
          <div className="kv-exp-empty">
            <LoaderCircle
              size={36}
              className="kv-exp-spin"
            />

            <h3>Loading expenses...</h3>
          </div>
        ) : error ? (
          <div className="kv-exp-empty">
            <TriangleAlert size={38} />

            <h3>Unable to load expenses</h3>

            <p>{error}</p>

            <button
              className="kv-exp-button"
              onClick={refresh}
            >
              Retry
            </button>
          </div>
        ) : !shopId ? (
          <div className="kv-exp-empty">
            <Store size={40} />

            <h3>No active shop selected</h3>

            <p>
              Select or create a shop to manage
              expenses.
            </p>
          </div>
        ) : invalidDateRange ? (
          <div className="kv-exp-empty">
            <CalendarRange size={38} />

            <h3>Invalid date range</h3>

            <p>
              Correct the dates to view expenses.
            </p>
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="kv-exp-empty">
            <Receipt size={44} />

            <h3>No expenses found</h3>

            <p>
              Record a new expense or change
              the current filters.
            </p>

            <button
              className="kv-exp-button"
              onClick={openAddModal}
            >
              <Plus size={18} />
              Add expense
            </button>
          </div>
        ) : (
          <>
            <div className="kv-exp-table-wrapper">
              <table className="kv-exp-table">
                <thead>
                  <tr>
                    <th>Expense</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Payment method</th>
                    <th>Date</th>
                    <th>Source</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses
                    .slice(
                      offset,
                      offset + pageSize
                    )
                    .map((expense) => {
                      const Icon =
                        CATEGORY_ICONS[
                          expense.category
                        ] || Receipt;

                      return (
                        <tr key={expense.id}>
                          <td>
                            <div className="kv-exp-item">
                              <div className="kv-exp-item-icon">
                                <Icon size={21} />
                              </div>

                              <div>
                                <strong>
                                  {expense.title}
                                </strong>

                                {expense.description && (
                                  <small
                                    title={
                                      expense.description
                                    }
                                  >
                                    {expense.description}
                                  </small>
                                )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="kv-exp-badge">
                              {EXPENSE_CATEGORY_LABELS[
                                expense.category
                              ] ||
                                formatEnumLabel(
                                  expense.category
                                )}
                            </span>
                          </td>

                          <td>
                            <strong className="kv-exp-amount">
                              {formatCurrency(
                                expense.amount
                              )}
                            </strong>
                          </td>

                          <td>
                            {PAYMENT_METHOD_LABELS[
                              expense.paymentMethod
                            ] ||
                              (
                                expense.paymentMethod
                                  ? formatEnumLabel(
                                      expense.paymentMethod
                                    )
                                  : "Not specified"
                              )}
                          </td>

                          <td>
                            {formatDate(
                              expense.expenseDate
                            )}
                          </td>

                          <td>
                            {expense.voiceGenerated ? (
                              <span className="kv-exp-voice">
                                <Mic size={14} />
                                Voice
                              </span>
                            ) : (
                              "Manual"
                            )}
                          </td>

                          <td>
                            <div className="kv-exp-actions">
                              <button
                                className="kv-exp-icon-button"
                                title="Edit expense"
                                aria-label={`Edit ${expense.title}`}
                                onClick={() =>
                                  openEditModal(expense)
                                }
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                className="kv-exp-icon-button kv-exp-icon-button--danger"
                                title="Delete expense"
                                aria-label={`Delete ${expense.title}`}
                                onClick={() =>
                                  openDeleteModal(expense)
                                }
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            <div className="kv-exp-pagination">
              <span>
                Showing {offset + 1}–
                {Math.min(
                  offset + pageSize,
                  filteredExpenses.length
                )}{" "}
                of {filteredExpenses.length}
              </span>

              <div className="kv-exp-actions">
                <button
                  className="kv-exp-icon-button"
                  aria-label="Previous page"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setPage(currentPage - 1)
                  }
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  {currentPage} / {totalPages}
                </span>

                <button
                  className="kv-exp-icon-button"
                  aria-label="Next page"
                  disabled={
                    currentPage >= totalPages
                  }
                  onClick={() =>
                    setPage(currentPage + 1)
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {modalOpen && (
        <ExpenseModal
          shopId={shopId}
          expense={editingExpense}
          onClose={closeModal}
          onSuccess={refresh}
        />
      )}

      {deleteTarget && (
        <div
          className="kv-exp-overlay"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <section
            className="kv-exp-modal kv-exp-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-expense-title"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="kv-exp-delete-icon">
              <Trash2 size={26} />
            </div>

            <h2 id="delete-expense-title">
              Delete expense?
            </h2>

            <p className="kv-exp-muted">
              You are about to permanently delete
              this expense. This will also affect
              expense totals and net profit reports.
            </p>

            <div className="kv-exp-delete-details">
              <strong>
                {deleteTarget.title}
              </strong>

              <strong>
                {formatCurrency(
                  deleteTarget.amount
                )}
              </strong>
            </div>

            {deleteError && (
              <div className="kv-exp-error">
                {deleteError}
              </div>
            )}

            <div className="kv-exp-modal-actions">
              <button
                className="kv-exp-button kv-exp-button--secondary"
                disabled={deleting}
                onClick={() =>
                  setDeleteTarget(null)
                }
              >
                Cancel
              </button>

              <button
                className="kv-exp-button kv-exp-button--danger"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? (
                  <LoaderCircle
                    size={17}
                    className="kv-exp-spin"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {deleting
                  ? "Deleting..."
                  : "Delete expense"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}