import {
  apiGet,
  shopPath,
} from "./apiService";

import {
  formatApiDate,
} from "../utils/formatters";

const baseUrl = (shopId) =>
  shopPath(shopId, "dashboard");

// Get complete dashboard for today
export const getTodayDashboard = (shopId) =>
  apiGet(baseUrl(shopId));

// Get complete dashboard by date
export const getDashboardByDate = (
  shopId,
  date
) =>
  apiGet(
    `${baseUrl(shopId)}/date`,
    { date }
  );

// Get daily sales
export const getDailySales = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/sales`,
    { date }
  );

// Get daily purchase cost
export const getDailyPurchaseCost = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/purchase-cost`,
    { date }
  );

// Get daily gross profit
export const getDailyGrossProfit = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/gross-profit`,
    { date }
  );

// Get daily net profit
export const getDailyNetProfit = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/net-profit`,
    { date }
  );

// Get daily profit margin
export const getDailyProfitMargin = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/profit-margin`,
    { date }
  );

// Get daily expenses
export const getDailyExpenses = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/expenses`,
    { date }
  );

// Get daily payments collected
export const getDailyPaymentsCollected = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/payments-collected`,
    { date }
  );

// Get daily pending payments
export const getDailyPendingPayments = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/pending-payments`,
    { date }
  );

// Get daily customers served
export const getDailyCustomersServed = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/customers-served`,
    { date }
  );

// Get daily transaction count
export const getDailyTransactionCount = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/transaction-count`,
    { date }
  );

// Get top-selling products
export const getTopSellingProducts = (
  shopId,
  startDate,
  endDate,
  limit = 5
) =>
  apiGet(
    `${baseUrl(shopId)}/top-products`,
    {
      startDate,
      endDate,
      limit,
    }
  );

const dashboardService = {
  getTodayDashboard,
  getDashboardByDate,
  getDailySales,
  getDailyPurchaseCost,
  getDailyGrossProfit,
  getDailyNetProfit,
  getDailyProfitMargin,
  getDailyExpenses,
  getDailyPaymentsCollected,
  getDailyPendingPayments,
  getDailyCustomersServed,
  getDailyTransactionCount,
  getTopSellingProducts,
};

export default dashboardService;