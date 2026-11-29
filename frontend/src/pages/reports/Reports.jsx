import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Download,
  Printer,
  CalendarRange,
  LoaderCircle,
  TriangleAlert,
  ChartNoAxesCombined,
  RefreshCw,
  Info,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";

import ReportFilters from "../../components/reports/ReportFilters";

import ReportSummary from "../../components/reports/ReportSummary";

import ReportTrendChart from "../../components/reports/ReportTrendChart";

import ReportBreakdown from "../../components/reports/ReportBreakdown";

import ReportTopProducts from "../../components/reports/ReportTopProducts";

import useShop from "../../hooks/useShop";

import {
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getCustomReport,
} from "../../services/reportService";

import {
  PAYMENT_METHOD_LABELS,
  EXPENSE_CATEGORY_LABELS,
} from "../../constants/enums";

import {
  formatApiDate,
  formatDate,
  formatCurrency,
  formatEnumLabel,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import "../../styles/reports.css";

function initialFilters() {
  const today = formatApiDate();

  return {
    period: "DAILY",
    date: today,
    month: today.slice(0, 7),
    startDate: `${today.slice(0, 7)}-01`,
    endDate: today,
  };
}

function escapeCsv(value) {
  let text = String(value ?? "");

  if (
    typeof value === "string" &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function validateFilters(filters) {
  const today = formatApiDate();

  if (
    ["DAILY", "WEEKLY"].includes(
      filters.period
    )
  ) {
    if (!filters.date || filters.date > today) {
      return "Select a valid report date.";
    }
  }

  if (filters.period === "MONTHLY") {
    if (
      !/^\d{4}-\d{2}$/.test(filters.month) ||
      filters.month > today.slice(0, 7)
    ) {
      return "Select a valid report month.";
    }
  }

  if (filters.period === "CUSTOM") {
    if (!filters.startDate || !filters.endDate) {
      return "Select both start and end dates.";
    }

    if (filters.startDate > filters.endDate) {
      return "Start date cannot be after end date.";
    }

    if (filters.endDate > today) {
      return "End date cannot be in the future.";
    }

    const days =
      (
        Date.parse(filters.endDate) -
        Date.parse(filters.startDate)
      ) / 86400000 + 1;

    if (days > 366) {
      return "Select a date range of 366 days or less.";
    }
  }

  return "";
}

async function fetchReport(shopId, filters) {
  switch (filters.period) {
    case "DAILY":
      return getDailyReport(
        shopId,
        filters.date
      );

    case "WEEKLY":
      return getWeeklyReport(
        shopId,
        filters.date
      );

    case "MONTHLY": {
      const [year, month] =
        filters.month.split("-").map(Number);

      return getMonthlyReport(
        shopId,
        year,
        month
      );
    }

    case "CUSTOM":
      return getCustomReport(
        shopId,
        filters.startDate,
        filters.endDate
      );

    default:
      throw new Error("Invalid report period.");
  }
}

export default function Reports() {
  const { shopId, selectedShop } = useShop();

  return (
    <ReportWorkspace
      key={shopId || "none"}
      shopId={shopId}
      shopName={selectedShop?.shopName}
    />
  );
}

function ReportWorkspace({
  shopId,
  shopName,
}) {
  const [filters, setFilters] =
    useState(initialFilters);

  const [appliedFilters, setAppliedFilters] =
    useState(initialFilters);

  const [report, setReport] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [filterError, setFilterError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const requestVersion = useRef(0);

  useEffect(() => {
    let active = true;

    const version = ++requestVersion.current;

    if (!shopId) {
      setReport(null);
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");
      setReport(null);

      try {
        const result = await fetchReport(
          shopId,
          appliedFilters
        );

        if (!result) {
          throw new Error(
            "The server returned an empty report."
          );
        }

        if (
          active &&
          version === requestVersion.current
        ) {
          setReport(result);
        }
      } catch (err) {
        if (
          active &&
          version === requestVersion.current
        ) {
          setError(
            getErrorMessage(
              err,
              "Unable to generate the report."
            )
          );
        }
      } finally {
        if (
          active &&
          version === requestVersion.current
        ) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [
    shopId,
    appliedFilters,
    refreshKey,
  ]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setFilterError("");
  };

  const applyFilters = () => {
    const validationError =
      validateFilters(filters);

    if (validationError) {
      setFilterError(validationError);
      return;
    }

    setFilterError("");
    setLoading(true);
    setReport(null);

    setAppliedFilters({
      ...filters,
    });
  };

  const refresh = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  const hasUnappliedFilters =
    JSON.stringify(filters) !==
    JSON.stringify(appliedFilters);

  const exportReport = () => {
    if (!report || loading) return;

    const rows = [
      ["KiranaVoice AI - Business Report"],
      ["Shop", report.shopName || shopName],
      ["Start date", report.startDate],
      ["End date", report.endDate],
      [],
      ["Financial summary", "Value"],
      ["Total sales", report.totalSales],
      ["Purchase cost", report.totalPurchaseCost],
      ["Gross profit", report.grossProfit],
      ["Gross profit margin (%)", report.grossProfitMargin],
      ["Operating expenses", report.totalExpenses],
      ["Net operating profit", report.netProfit],
      ["Net profit margin (%)", report.netProfitMargin],
      ["Transactions", report.totalTransactions],
      ["Customers served", report.totalCustomersServed],
      ["Payments collected", report.totalPaymentsCollected],
      ["Pending payments", report.pendingPayments],
      ["Total outstanding balance", report.totalOutstandingBalance],
      [],
      ["Payment method", "Amount"],
      ...Object.entries(
        report.paymentMethodSummary || {}
      ).map(([key, value]) => [
        PAYMENT_METHOD_LABELS[key] ||
          formatEnumLabel(key),
        value,
      ]),
      [],
      ["Expense category", "Amount"],
      ...Object.entries(
        report.expenseCategorySummary || {}
      ).map(([key, value]) => [
        EXPENSE_CATEGORY_LABELS[key] ||
          formatEnumLabel(key),
        value,
      ]),
      [],
      ["Date", "Sales", "Net profit"],
    ];

    const dailySales = report.dailySales || {};
    const dailyProfit = report.dailyProfit || {};

    const dates = [
      ...new Set([
        ...Object.keys(dailySales),
        ...Object.keys(dailyProfit),
      ]),
    ].sort();

    dates.forEach((date) => {
      rows.push([
        date,
        dailySales[date] || 0,
        dailyProfit[date] || 0,
      ]);
    });

    rows.push(
      [],
      [
        "Product",
        "Quantity sold",
        "Unit",
        "Revenue",
        "Gross profit",
      ]
    );

    (report.topSellingProducts || [])
      .forEach((product) => {
        rows.push([
          product.productName,
          product.totalQuantitySold,
          product.unit,
          product.totalRevenue,
          product.totalProfit,
        ]);
      });

    const csv = rows
      .map((row) =>
        row.map(escapeCsv).join(",")
      )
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
      `kiranavoice-report-${report.startDate}-${report.endDate}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );

    toast.success("Report exported.");
  };

  return (
    <div className="kv-report-page">
      <div className="kv-report-no-print">
        <PageHeader
          eyebrow="BUSINESS INTELLIGENCE"
          title="Reports & Analytics"
          description="Understand your business performance through detailed financial insights."
          actions={
            <div className="kv-report-actions">
              <button
                className="kv-report-button kv-report-button--secondary"
                disabled={!report || loading}
                onClick={() => window.print()}
              >
                <Printer size={17} />
                Print
              </button>

              <button
                className="kv-report-button"
                disabled={!report || loading}
                onClick={exportReport}
              >
                <Download size={17} />
                Export report
              </button>
            </div>
          }
        />
      </div>

      <div className="kv-report-no-print">
        <ReportFilters
          filters={filters}
          onChange={handleFilterChange}
          onApply={applyFilters}
          loading={loading}
          error={filterError}
        />

        {hasUnappliedFilters && (
          <p className="kv-report-filter-notice">
            <Info size={16} />

            Generate a report to apply your
            updated filters.
          </p>
        )}
      </div>

      {!shopId ? (
        <section className="kv-report-panel">
          <div className="kv-report-empty">
            <ChartNoAxesCombined size={44} />

            <h3>No active shop selected</h3>

            <p>
              Select an active shop to view
              its financial reports.
            </p>
          </div>
        </section>
      ) : loading ? (
        <>
          <ReportSummary loading />

          <section className="kv-report-panel">
            <div className="kv-report-empty">
              <LoaderCircle
                size={38}
                className="kv-report-spin"
              />

              <h3>Generating your report...</h3>

              <p>
                Analysing your sales, expenses
                and business performance.
              </p>
            </div>
          </section>
        </>
      ) : error ? (
        <section className="kv-report-panel">
          <div className="kv-report-empty">
            <TriangleAlert size={42} />

            <h3>Unable to generate report</h3>

            <p>{error}</p>

            <button
              className="kv-report-button"
              onClick={refresh}
            >
              <RefreshCw size={17} />
              Retry
            </button>
          </div>
        </section>
      ) : report ? (
        <>
          <div className="kv-report-period-banner">
            <div className="kv-report-period-icon">
              <CalendarRange size={25} />
            </div>

            <div className="kv-report-period-details">
              <span>
                {report.shopName || shopName}
              </span>

              <h2>Business performance report</h2>

              <p>
                {formatDate(report.startDate)}
                {" — "}
                {formatDate(report.endDate)}
              </p>
            </div>

            <button
              className="kv-report-refresh kv-report-no-print"
              onClick={refresh}
              aria-label="Refresh report"
              title="Refresh report"
            >
              <RefreshCw size={19} />
            </button>
          </div>

          <ReportSummary report={report} />

          <section className="kv-report-profit-banner">
            <div>
              <span>Sales revenue</span>

              <strong>
                {formatCurrency(report.totalSales)}
              </strong>
            </div>

            <span className="kv-report-operator">
              −
            </span>

            <div>
              <span>Product cost</span>

              <strong>
                {formatCurrency(
                  report.totalPurchaseCost
                )}
              </strong>
            </div>

            <span className="kv-report-operator">
              −
            </span>

            <div>
              <span>Operating expenses</span>

              <strong>
                {formatCurrency(
                  report.totalExpenses
                )}
              </strong>
            </div>

            <span className="kv-report-operator">
              =
            </span>

            <div className="kv-report-profit-result">
              <span>Net operating profit</span>

              <strong
                className={
                  Number(report.netProfit) < 0
                    ? "kv-report-negative"
                    : ""
                }
              >
                {formatCurrency(report.netProfit)}
              </strong>
            </div>
          </section>

          <ReportTrendChart report={report} />

          <div className="kv-report-two-columns">
            <ReportBreakdown
              title="Payment methods"
              description="Payments collected during this period."
              summary={report.paymentMethodSummary}
              labels={PAYMENT_METHOD_LABELS}
            />

            <ReportBreakdown
              title="Expense breakdown"
              description="Category-wise operating expenses."
              summary={report.expenseCategorySummary}
              labels={EXPENSE_CATEGORY_LABELS}
            />
          </div>

          <ReportTopProducts
            products={report.topSellingProducts || []}
          />

          <div className="kv-report-information">
            <Info size={21} />

            <div>
              <strong>
                Understanding your financial report
              </strong>

              <p>
                Sales and profit are calculated from
                confirmed transactions. Payment
                collections are based on payment
                dates. Pending payments reflect the
                current outstanding amounts on bills
                in the selected period. Total
                outstanding credit represents the
                current overall customer balance.
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}