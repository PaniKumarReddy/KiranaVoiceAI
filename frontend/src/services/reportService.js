import {
  apiGet,
  shopPath,
} from "./apiService";

import {
  formatApiDate,
} from "../utils/formatters";

const baseUrl = (shopId) =>
  shopPath(shopId, "reports");

// Get daily report
export const getDailyReport = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/daily`,
    { date }
  );

// Get weekly report
export const getWeeklyReport = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/weekly`,
    { date }
  );

// Get monthly report
export const getMonthlyReport = (
  shopId,
  year,
  month
) =>
  apiGet(
    `${baseUrl(shopId)}/monthly`,
    {
      year,
      month,
    }
  );

// Get custom date-range report
export const getCustomReport = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/custom`,
    {
      startDate,
      endDate,
    }
  );

// Get sales summary
export const getSalesSummary = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/sales-summary`,
    {
      startDate,
      endDate,
    }
  );

// Get profit summary
export const getProfitSummary = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/profit-summary`,
    {
      startDate,
      endDate,
    }
  );

// Get expense summary
export const getExpenseSummary = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/expense-summary`,
    {
      startDate,
      endDate,
    }
  );

// Get payment method summary
export const getPaymentMethodSummary = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/payment-summary`,
    {
      startDate,
      endDate,
    }
  );

// Get top-selling products
export const getTopSellingProducts = (
  shopId,
  startDate,
  endDate,
  limit = 10
) =>
  apiGet(
    `${baseUrl(shopId)}/top-products`,
    {
      startDate,
      endDate,
      limit,
    }
  );

const reportService = {
  getDailyReport,
  getWeeklyReport,
  getMonthlyReport,
  getCustomReport,
  getSalesSummary,
  getProfitSummary,
  getExpenseSummary,
  getPaymentMethodSummary,
  getTopSellingProducts,
};

export default reportService;