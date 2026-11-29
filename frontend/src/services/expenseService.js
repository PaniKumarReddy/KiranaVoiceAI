import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  shopPath,
} from "./apiService";

import {
  generateRequestId,
} from "../utils/helpers";

import {
  formatApiDate,
} from "../utils/formatters";

const baseUrl = (shopId) =>
  shopPath(shopId, "expenses");

// Create expense
export const createExpense = (
  shopId,
  data
) =>
  apiPost(baseUrl(shopId), {
    ...data,

    requestId:
      data.requestId || generateRequestId(),

    expenseDate:
      data.expenseDate || formatApiDate(),

    voiceGenerated:
      data.voiceGenerated ?? false,
  });

// Get all expenses
export const getAllExpenses = (shopId) =>
  apiGet(baseUrl(shopId));

// Get expense details
export const getExpenseById = (
  shopId,
  expenseId
) =>
  apiGet(
    `${baseUrl(shopId)}/${expenseId}`
  );

// Update expense
export const updateExpense = (
  shopId,
  expenseId,
  data
) =>
  apiPut(
    `${baseUrl(shopId)}/${expenseId}`,
    {
      ...data,

      requestId:
        data.requestId || generateRequestId(),
    }
  );

// Delete expense
export const deleteExpense = (
  shopId,
  expenseId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${expenseId}`
  );

// Get expenses by date
export const getExpensesByDate = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/date`,
    { date }
  );

// Get expenses between dates
export const getExpensesBetweenDates = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/date-range`,
    {
      startDate,
      endDate,
    }
  );

// Get expenses by category
export const getExpensesByCategory = (
  shopId,
  category
) =>
  apiGet(
    `${baseUrl(shopId)}/category`,
    { category }
  );

// Get total expenses by date
export const getTotalExpensesByDate = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/total/date`,
    { date }
  );

// Get total expenses between dates
export const getTotalExpensesBetweenDates = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/total/date-range`,
    {
      startDate,
      endDate,
    }
  );

// Get expense category summary
export const getExpenseCategorySummary = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/category-summary`,
    {
      startDate,
      endDate,
    }
  );

const expenseService = {
  createExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpensesByDate,
  getExpensesBetweenDates,
  getExpensesByCategory,
  getTotalExpensesByDate,
  getTotalExpensesBetweenDates,
  getExpenseCategorySummary,
};

export default expenseService;