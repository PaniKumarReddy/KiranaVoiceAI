import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  subDays,
  parseISO,
  eachDayOfInterval,
  format,
} from "date-fns";

import {
  Wallet,
  ShoppingBag,
  TrendingUp,
  ChartNoAxesCombined,
  Banknote,
  Percent,
  UsersRound,
  BookOpen,
  ReceiptText,
  Package,
  CircleCheck,
  TriangleAlert,
  RefreshCw,
  CalendarDays,
  Mic,
  ArrowUpRight,
  CircleAlert,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";

import StatCard from "../../components/dashboard/StatCard";
import DashboardSkeleton from "../../components/dashboard/DashboardSkeleton";
import QuickActions from "../../components/dashboard/QuickActions";
import SalesChart from "../../components/dashboard/SalesChart";
import LowStockAlerts from "../../components/dashboard/LowStockAlerts";
import TopSellingProducts from "../../components/dashboard/TopSellingProducts";
import RecentTransactions from "../../components/dashboard/RecentTransactions";

import useAuth from "../../hooks/useAuth";
import useShop from "../../hooks/useShop";
import useLanguage from "../../hooks/useLanguage";

import {
  getDashboardByDate,
} from "../../services/dashboardService";

import {
  getCustomReport,
} from "../../services/reportService";

import {
  formatCurrency,
  formatNumber,
  formatPercentage,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import { ROUTES } from "../../constants/routes";

import appConfig from "../../config/appConfig";

import "../../styles/dashboard.css";

function getTodayInIndia() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getDashboardGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date())
  );

  if (hour < 12) return "Good morning";

  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

function buildChartData(
  report,
  startDate,
  endDate
) {
  const dailySales = report?.dailySales || {};
  const dailyProfit = report?.dailyProfit || {};

  return eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  }).map((day) => {
    const date = format(day, "yyyy-MM-dd");

    return {
      date,
      sales: Number(dailySales[date] ?? 0),
      profit: Number(dailyProfit[date] ?? 0),
    };
  });
}

export default function Dashboard() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    shopId,
    selectedShop,
  } = useShop();

  const { t } = useLanguage();

  const today = getTodayInIndia();

  const [selectedDate, setSelectedDate] =
    useState(today);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [dashboard, setDashboard] =
    useState(null);

  const [chartData, setChartData] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [chartLoading, setChartLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [chartError, setChartError] =
    useState("");

  const [lastUpdated, setLastUpdated] =
    useState(null);

  const refreshDashboard = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  /*
   * Load the selected day's dashboard.
   * The active flag prevents older requests
   * from replacing newer dashboard data.
   */
  useEffect(() => {
    if (!shopId || !selectedDate) {
      return;
    }

    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      setDashboard(null);

      try {
        const response = await getDashboardByDate(
          shopId,
          selectedDate
        );

        if (!active) return;

        if (!response) {
          throw new Error(
            "Dashboard data is unavailable."
          );
        }

        setDashboard(response);
        setLastUpdated(new Date());
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load your dashboard."
          )
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [
    shopId,
    selectedDate,
    refreshKey,
  ]);

  /*
   * Load the seven-day sales and net profit chart.
   * Chart failure will not prevent the main
   * dashboard from displaying.
   */
  useEffect(() => {
    if (!shopId || !selectedDate) {
      return;
    }

    let active = true;

    const loadChart = async () => {
      setChartLoading(true);
      setChartError("");
      setChartData([]);

      try {
        const startDate = format(
          subDays(parseISO(selectedDate), 6),
          "yyyy-MM-dd"
        );

        const response = await getCustomReport(
          shopId,
          startDate,
          selectedDate
        );

        if (!active) return;

        if (!response) {
          throw new Error(
            "Sales report data is unavailable."
          );
        }

        setChartData(
          buildChartData(
            response,
            startDate,
            selectedDate
          )
        );
      } catch (requestError) {
        if (!active) return;

        setChartError(
          getErrorMessage(
            requestError,
            "Unable to load sales performance."
          )
        );
      } finally {
        if (active) {
          setChartLoading(false);
        }
      }
    };

    loadChart();

    return () => {
      active = false;
    };
  }, [
    shopId,
    selectedDate,
    refreshKey,
  ]);

  const handleDateChange = (event) => {
    const value = event.target.value;

    if (!value || value > today) {
      return;
    }

    setSelectedDate(value);
  };

  const firstName =
    user?.fullName?.trim().split(/\s+/)[0] ||
    "Shop Owner";

  const financialStats = dashboard
    ? [
        {
          title: "Total sales",
          value: formatCurrency(
            dashboard.totalSales
          ),
          icon: Wallet,
          description: "Revenue from confirmed bills",
          variant: "primary",
          onClick: () => navigate(ROUTES.BILLING),
        },
        {
          title: "Purchase cost",
          value: formatCurrency(
            dashboard.totalPurchaseCost
          ),
          icon: ShoppingBag,
          description: "Cost of goods sold",
        },
        {
          title: "Gross profit",
          value: formatCurrency(
            dashboard.grossProfit
          ),
          icon: TrendingUp,
          valueColor:
            Number(dashboard.grossProfit) < 0
              ? "error"
              : "success",
          description: "Sales minus purchase cost",
        },
        {
          title: "Net profit",
          value: formatCurrency(
            dashboard.netProfit
          ),
          icon: ChartNoAxesCombined,
          valueColor:
            Number(dashboard.netProfit) < 0
              ? "error"
              : "success",
          description: "Gross profit minus expenses",
        },
        {
          title: "Business expenses",
          value: formatCurrency(
            dashboard.totalExpenses
          ),
          icon: Banknote,
          description: "Recorded operating expenses",
          onClick: () => navigate(ROUTES.EXPENSES),
        },
        {
          title: "Gross profit margin",
          value: formatPercentage(
            dashboard.profitMargin
          ),
          icon: Percent,
          valueColor:
            Number(dashboard.profitMargin) < 0
              ? "error"
              : "success",
          description: "Gross profit as a share of sales",
        },
        {
          title: "Payments collected",
          value: formatCurrency(
            dashboard.paymentsCollected
          ),
          icon: CircleCheck,
          description: "Payments received on selected date",
          onClick: () => navigate(ROUTES.PAYMENTS),
        },
        {
          title: "Pending payments",
          value: formatCurrency(
            dashboard.pendingPayments
          ),
          icon: BookOpen,
          valueColor:
            Number(dashboard.pendingPayments) > 0
              ? "warning"
              : "default",
          description: "Outstanding on selected day's bills",
          onClick: () => navigate(ROUTES.KHATA),
        },
      ]
    : [];

  const businessStats = dashboard
    ? [
        {
          title: "Customers served",
          value: formatNumber(
            dashboard.customersServed
          ),
          icon: UsersRound,
          description: "Selected date",
          onClick: () => navigate(ROUTES.CUSTOMERS),
        },
        {
          title: "Total transactions",
          value: formatNumber(
            dashboard.totalTransactions
          ),
          icon: ReceiptText,
          description: "Confirmed transactions",
          onClick: () => navigate(ROUTES.BILLING),
        },
        {
          title: "Registered customers",
          value: formatNumber(
            dashboard.totalCustomers
          ),
          icon: UsersRound,
          description: "Current active customers",
          onClick: () => navigate(ROUTES.CUSTOMERS),
        },
        {
          title: "Total products",
          value: formatNumber(
            dashboard.totalProducts
          ),
          icon: Package,
          description: "Current active products",
          onClick: () => navigate(ROUTES.PRODUCTS),
        },
        {
          title: "Low stock",
          value: formatNumber(
            dashboard.lowStockCount
          ),
          icon: TriangleAlert,
          valueColor:
            Number(dashboard.lowStockCount) > 0
              ? "warning"
              : "default",
          description: "Current inventory alerts",
          onClick: () => navigate(ROUTES.INVENTORY),
        },
        {
          title: "Out of stock",
          value: formatNumber(
            dashboard.outOfStockCount
          ),
          icon: Package,
          valueColor:
            Number(dashboard.outOfStockCount) > 0
              ? "error"
              : "default",
          description: "Currently unavailable products",
          onClick: () => navigate(ROUTES.INVENTORY),
        },
      ]
    : [];

  return (
    <div className="kv-dashboard">
      <PageHeader
        eyebrow="BUSINESS OVERVIEW"
        title={`${getDashboardGreeting()}, ${firstName}!`}
        description={`Here's what's happening at ${
          selectedShop?.shopName || "your shop"
        }.`}
        actions={
          <div className="kv-dashboard-filters">
            <div className="kv-dashboard-date">
              <CalendarDays size={17} />

              <input
                type="date"
                value={selectedDate}
                max={today}
                aria-label="Select dashboard date"
                onChange={handleDateChange}
              />
            </div>

            {selectedDate !== today && (
              <button
                type="button"
                className="kv-dashboard-today-button"
                onClick={() => setSelectedDate(today)}
              >
                Today
              </button>
            )}

            <button
              type="button"
              className="kv-dashboard-refresh"
              disabled={loading}
              onClick={refreshDashboard}
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
            >
              <RefreshCw
                size={18}
                className={
                  loading ? "kv-dashboard-spinning" : ""
                }
              />
            </button>
          </div>
        }
      />

      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <EmptyState
          icon={CircleAlert}
          title="Unable to load dashboard"
          description={error}
          actionLabel={t("common.retry")}
          actionIcon={RefreshCw}
          onAction={refreshDashboard}
        />
      ) : dashboard ? (
        <>
          <div className="kv-dashboard-date-caption">
            <span>
              {selectedDate === today
                ? "Today's financial overview"
                : `Financial overview for ${format(
                    parseISO(selectedDate),
                    "dd MMMM yyyy"
                  )}`}
            </span>

            {lastUpdated && (
              <span>
                Updated at{" "}
                {new Intl.DateTimeFormat("en-IN", {
                  timeZone: "Asia/Kolkata",
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                }).format(lastUpdated)}
              </span>
            )}
          </div>

          <section
            className="kv-dashboard-stats"
            aria-label="Financial statistics"
          >
            {financialStats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}
          </section>

          {appConfig.voiceEnabled && (
            <section className="kv-dashboard-voice-banner">
              <div className="kv-dashboard-voice-banner__icon">
                <Mic size={29} strokeWidth={1.7} />
              </div>

              <div className="kv-dashboard-voice-banner__content">
                <span>YOUR INTELLIGENT BUSINESS ASSISTANT</span>

                <h2>Your voice. Your business.</h2>

                <p>
                  Create bills, check stock, record expenses
                  and understand your profits using your voice.
                </p>

                <div
                  className="kv-dashboard-waveform"
                  aria-hidden="true"
                >
                  {[12, 22, 34, 18, 40, 26, 14, 32, 20, 12].map(
                    (height, index) => (
                      <span
                        key={index}
                        style={{
                          height: `${height}px`,
                        }}
                      />
                    )
                  )}
                </div>
              </div>

              <button
                type="button"
                className="kv-dashboard-voice-banner__button"
                onClick={() =>
                  navigate(ROUTES.VOICE_ASSISTANT)
                }
              >
                <Mic size={17} />

                Start speaking

                <ArrowUpRight size={16} />
              </button>
            </section>
          )}

          <div className="kv-dashboard-overview-grid">
            <SalesChart
              data={chartData}
              loading={chartLoading}
              error={chartError}
              onRetry={refreshDashboard}
            />

            <QuickActions />
          </div>

          <section className="kv-dashboard-business">
            <div className="kv-dashboard-section-heading">
              <h2>Business activity</h2>

              <p>
                Daily transactions and current business records.
              </p>
            </div>

            <div className="kv-dashboard-business-grid">
              {businessStats.map((stat) => (
                <StatCard
                  key={stat.title}
                  {...stat}
                />
              ))}
            </div>
          </section>

          <section className="kv-dashboard-khata-banner">
            <div className="kv-dashboard-khata-banner__icon">
              <BookOpen size={25} />
            </div>

            <div className="kv-dashboard-khata-banner__content">
              <span>Total outstanding customer credit</span>

              <strong>
                {formatCurrency(
                  dashboard.totalOutstandingBalance
                )}
              </strong>

              <p>
                Current unpaid balance across all customer accounts.
              </p>
            </div>

            <button
              type="button"
              className="kv-dashboard-primary-button"
              onClick={() => navigate(ROUTES.KHATA)}
            >
              Manage Digital Khata

              <ArrowUpRight size={16} />
            </button>
          </section>

          <div className="kv-dashboard-two-column">
            <LowStockAlerts
              products={
                dashboard.lowStockProducts || []
              }
              totalCount={
                dashboard.lowStockCount || 0
              }
            />

            <TopSellingProducts
              products={
                dashboard.topSellingProducts || []
              }
            />
          </div>

          <RecentTransactions
            transactions={
              dashboard.recentTransactions || []
            }
          />

          <footer className="kv-dashboard-footer">
            <span>KiranaVoice AI</span>

            <span>
              Empowering Bharat's small businesses.
            </span>
          </footer>
        </>
      ) : (
        <EmptyState
          title="Dashboard unavailable"
          description="Refresh the dashboard to load your business information."
          actionLabel="Refresh"
          onAction={refreshDashboard}
        />
      )}
    </div>
  );
}