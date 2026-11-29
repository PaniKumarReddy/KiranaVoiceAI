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
  shopPath(shopId, "payments");

// Record a payment
export const recordPayment = (
  shopId,
  data
) =>
  apiPost(baseUrl(shopId), {
    ...data,

    requestId:
      data.requestId || generateRequestId(),
  });

// Get all payments
export const getAllPayments = (shopId) =>
  apiGet(baseUrl(shopId));

// Get payment details
export const getPaymentById = (
  shopId,
  paymentId
) =>
  apiGet(
    `${baseUrl(shopId)}/${paymentId}`
  );

// Get payments by transaction
export const getPaymentsByTransaction = (
  shopId,
  transactionId
) =>
  apiGet(
    `${baseUrl(shopId)}/transaction/${transactionId}`
  );

// Get payments by customer
export const getPaymentsByCustomer = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/customer/${customerId}`
  );

// Get payments by method
export const getPaymentsByMethod = (
  shopId,
  method
) =>
  apiGet(
    `${baseUrl(shopId)}/method`,
    { method }
  );

// Get payments by date
export const getPaymentsByDate = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/date`,
    { date }
  );

// Get payments between dates
export const getPaymentsBetweenDates = (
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

// Get total payments collected
export const getTotalPaymentsCollected = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/total`,
    {
      startDate,
      endDate,
    }
  );

const paymentService = {
  recordPayment,
  getAllPayments,
  getPaymentById,
  getPaymentsByTransaction,
  getPaymentsByCustomer,
  getPaymentsByMethod,
  getPaymentsByDate,
  getPaymentsBetweenDates,
  getTotalPaymentsCollected,
};

export default paymentService;