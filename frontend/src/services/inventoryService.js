import {
  apiGet,
  apiPost,
  shopPath,
} from "./apiService";

const baseUrl = (shopId) =>
  shopPath(shopId, "inventory");

// Update product stock
export const updateStock = (
  shopId,
  data
) =>
  apiPost(
    `${baseUrl(shopId)}/stock`,
    data
  );

// Get current product stock
export const getCurrentStock = (
  shopId,
  productId
) =>
  apiGet(
    `${baseUrl(shopId)}/products/${productId}/stock`
  );

// Check stock availability
export const isStockAvailable = (
  shopId,
  productId,
  quantity
) =>
  apiGet(
    `${baseUrl(shopId)}/products/${productId}/availability`,
    { quantity }
  );

// Get all inventory movements
export const getAllMovements = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/movements`
  );

// Get product inventory movements
export const getProductMovements = (
  shopId,
  productId
) =>
  apiGet(
    `${baseUrl(shopId)}/products/${productId}/movements`
  );

// Get inventory movements by type
export const getMovementsByType = (
  shopId,
  type
) =>
  apiGet(
    `${baseUrl(shopId)}/movements/type`,
    { type }
  );

// Get movements between dates
export const getMovementsBetweenDates = (
  shopId,
  startDate,
  endDate
) =>
  apiGet(
    `${baseUrl(shopId)}/movements/date-range`,
    {
      startDate,
      endDate,
    }
  );

// Get movements by transaction
export const getMovementsByTransaction = (
  shopId,
  transactionId
) =>
  apiGet(
    `${baseUrl(shopId)}/movements/transaction/${transactionId}`
  );

// Get low-stock products
export const getLowStockProducts = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/low-stock`
  );

// Get out-of-stock products
export const getOutOfStockProducts = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/out-of-stock`
  );

// Get inventory purchase value
export const getTotalInventoryValue = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/purchase-value`
  );

// Get inventory selling value
export const getTotalInventorySellingValue = (
  shopId
) =>
  apiGet(
    `${baseUrl(shopId)}/selling-value`
  );

const inventoryService = {
  updateStock,
  getCurrentStock,
  isStockAvailable,
  getAllMovements,
  getProductMovements,
  getMovementsByType,
  getMovementsBetweenDates,
  getMovementsByTransaction,
  getLowStockProducts,
  getOutOfStockProducts,
  getTotalInventoryValue,
  getTotalInventorySellingValue,
};

export default inventoryService;