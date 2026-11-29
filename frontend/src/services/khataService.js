import {
  apiGet,
  apiPost,
  shopPath,
} from "./apiService";

import {
  generateRequestId,
} from "../utils/helpers";

import {
  formatApiDate,
} from "../utils/formatters";

const baseUrl = (shopId) =>
  shopPath(shopId, "khata");

// Get customer khata
export const getCustomerKhata = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/customer/${customerId}`
  );

// Get customers with pending balances
export const getPendingCustomers = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/pending-customers`
  );

// Get overdue customers
export const getOverdueCustomers = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/overdue-customers`,
    { date }
  );

// Get upcoming due payments
export const getUpcomingDuePayments = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/upcoming`,
    {
      startDate,
      endDate,
    }
  );

// Get all khata entries
export const getAllKhataEntries = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/entries`
  );

// Get customer khata history
export const getCustomerKhataHistory = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/customer/${customerId}/history`
  );

// Get khata entries by transaction
export const getEntriesByTransaction = (
  shopId,
  transactionId
) =>
  apiGet(
    `${baseUrl(shopId)}/transaction/${transactionId}`
  );

// Get customer pending balance
export const getCustomerPendingBalance = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/customer/${customerId}/balance`
  );

// Get total pending balance
export const getTotalPendingBalance = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/total-balance`
  );

// Collect pending payment
export const collectPendingPayment = (
  shopId,
  data
) =>
  apiPost(
    `${baseUrl(shopId)}/collect-payment`,
    {
      ...data,

      requestId:
        data.requestId || generateRequestId(),
    }
  );

const khataService = {
  getCustomerKhata,
  getPendingCustomers,
  getOverdueCustomers,
  getUpcomingDuePayments,
  getAllKhataEntries,
  getCustomerKhataHistory,
  getEntriesByTransaction,
  getCustomerPendingBalance,
  getTotalPendingBalance,
  collectPendingPayment,
};

export default khataService;