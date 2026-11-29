import {
  apiGet,
  apiPost,
  apiPatch,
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
  shopPath(shopId, "bills");

// Create a draft bill
export const createBill = (
  shopId,
  data = {}
) =>
  apiPost(baseUrl(shopId), {
    ...data,

    requestId:
      data.requestId || generateRequestId(),

    transactionDate:
      data.transactionDate || formatApiDate(),

    items: data.items ?? [],

    discount: data.discount ?? 0,

    voiceGenerated: data.voiceGenerated ?? false,
  });

// Get all bills
export const getAllBills = (shopId) =>
  apiGet(baseUrl(shopId));

// Get bill details
export const getBillById = (
  shopId,
  transactionId
) =>
  apiGet(
    `${baseUrl(shopId)}/${transactionId}`
  );

// Get bill by invoice number
export const getBillByInvoiceNumber = (
  shopId,
  invoiceNumber
) =>
  apiGet(
    `${baseUrl(shopId)}/invoice/${encodeURIComponent(
      invoiceNumber
    )}`
  );

// Get bills by date
export const getBillsByDate = (
  shopId,
  date = formatApiDate()
) =>
  apiGet(
    `${baseUrl(shopId)}/date`,
    { date }
  );

// Get bills between dates
export const getBillsBetweenDates = (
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

// Get bills by customer
export const getBillsByCustomer = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/customer/${customerId}`
  );

// Get bills by transaction status
export const getBillsByTransactionStatus = (
  shopId,
  status
) =>
  apiGet(
    `${baseUrl(shopId)}/transaction-status`,
    { status }
  );

// Get bills by payment status
export const getBillsByPaymentStatus = (
  shopId,
  status
) =>
  apiGet(
    `${baseUrl(shopId)}/payment-status`,
    { status }
  );

// Add product to draft bill
export const addItem = (
  shopId,
  transactionId,
  data
) =>
  apiPost(
    `${baseUrl(shopId)}/${transactionId}/items`,
    data
  );

// Update item quantity
export const updateItemQuantity = (
  shopId,
  transactionId,
  itemId,
  quantity
) =>
  apiPatch(
    `${baseUrl(shopId)}/${transactionId}/items/${itemId}/quantity`,
    null,
    {
      params: { quantity },
    }
  );

// Remove bill item
export const removeItem = (
  shopId,
  transactionId,
  itemId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${transactionId}/items/${itemId}`
  );

// Assign customer to bill
export const assignCustomer = (
  shopId,
  transactionId,
  customerId = null
) =>
  apiPatch(
    `${baseUrl(shopId)}/${transactionId}/customer`,
    null,
    {
      params: { customerId },
    }
  );

// Apply discount
export const applyDiscount = (
  shopId,
  transactionId,
  discount
) =>
  apiPatch(
    `${baseUrl(shopId)}/${transactionId}/discount`,
    null,
    {
      params: { discount },
    }
  );

// Update bill notes
export const updateBillNotes = (
  shopId,
  transactionId,
  notes = ""
) =>
  apiPatch(
    `${baseUrl(shopId)}/${transactionId}/notes`,
    null,
    {
      params: { notes },
    }
  );

// Recalculate bill
export const recalculateBill = (
  shopId,
  transactionId
) =>
  apiPost(
    `${baseUrl(shopId)}/${transactionId}/recalculate`
  );

// Request bill confirmation
export const requestConfirmation = (
  shopId,
  transactionId
) =>
  apiPost(
    `${baseUrl(shopId)}/${transactionId}/request-confirmation`
  );

// Confirm bill and payment
export const confirmBill = (
  shopId,
  data
) =>
  apiPost(
    `${baseUrl(shopId)}/confirm`,
    {
      ...data,

      requestId:
        data.requestId || generateRequestId(),

      paidAmount: data.paidAmount ?? 0,
    }
  );

// Cancel draft bill
export const cancelBill = (
  shopId,
  transactionId,
  reason = ""
) =>
  apiPost(
    `${baseUrl(shopId)}/${transactionId}/cancel`,
    null,
    {
      params: { reason },
    }
  );

const billingService = {
  createBill,
  getAllBills,
  getBillById,
  getBillByInvoiceNumber,
  getBillsByDate,
  getBillsBetweenDates,
  getBillsByCustomer,
  getBillsByTransactionStatus,
  getBillsByPaymentStatus,
  addItem,
  updateItemQuantity,
  removeItem,
  assignCustomer,
  applyDiscount,
  updateBillNotes,
  recalculateBill,
  requestConfirmation,
  confirmBill,
  cancelBill,
};

export default billingService;