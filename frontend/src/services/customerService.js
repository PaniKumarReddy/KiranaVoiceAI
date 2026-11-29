import {
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  shopPath,
} from "./apiService";

const baseUrl = (shopId) =>
  shopPath(shopId, "customers");

// Create customer
export const createCustomer = (shopId, data) =>
  apiPost(baseUrl(shopId), data);

// Get all customers
export const getAllCustomers = (shopId) =>
  apiGet(baseUrl(shopId));

// Get active customers
export const getActiveCustomers = (shopId) =>
  apiGet(`${baseUrl(shopId)}/active`);

// Get customer details
export const getCustomerById = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/${customerId}`
  );

// Search customers by name
export const searchCustomers = (
  shopId,
  keyword
) =>
  apiGet(
    `${baseUrl(shopId)}/search`,
    { keyword }
  );

// Search customers by mobile number
export const getCustomersByPhoneNumber = (
  shopId,
  phoneNumber
) =>
  apiGet(
    `${baseUrl(shopId)}/phone`,
    { phoneNumber }
  );

// Get customer transaction history
export const getCustomerTransactions = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/${customerId}/transactions`
  );

// Get customer pending balance
export const getCustomerPendingBalance = (
  shopId,
  customerId
) =>
  apiGet(
    `${baseUrl(shopId)}/${customerId}/pending-balance`
  );

// Update customer
export const updateCustomer = (
  shopId,
  customerId,
  data
) =>
  apiPut(
    `${baseUrl(shopId)}/${customerId}`,
    data
  );

// Update customer status
export const updateCustomerStatus = (
  shopId,
  customerId,
  active
) =>
  apiPatch(
    `${baseUrl(shopId)}/${customerId}/status`,
    null,
    {
      params: { active },
    }
  );

// Delete customer
export const deleteCustomer = (
  shopId,
  customerId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${customerId}`
  );

const customerService = {
  createCustomer,
  getAllCustomers,
  getActiveCustomers,
  getCustomerById,
  searchCustomers,
  getCustomersByPhoneNumber,
  getCustomerTransactions,
  getCustomerPendingBalance,
  updateCustomer,
  updateCustomerStatus,
  deleteCustomer,
};

export default customerService;