import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
} from "./apiService";

const BASE_URL = "/shops";

// Create a new shop
export const createShop = (data) =>
  apiPost(BASE_URL, data);

// Get all shops belonging to the owner
export const getMyShops = () =>
  apiGet(BASE_URL);

// Get default shop
export const getDefaultShop = () =>
  apiGet(`${BASE_URL}/default`);

// Get shop details
export const getShopById = (shopId) =>
  apiGet(`${BASE_URL}/${shopId}`);

// Update shop details
export const updateShop = (shopId, data) =>
  apiPut(`${BASE_URL}/${shopId}`, data);

// Deactivate shop
export const deactivateShop = (shopId) =>
  apiDelete(`${BASE_URL}/${shopId}`);

const shopService = {
  createShop,
  getMyShops,
  getDefaultShop,
  getShopById,
  updateShop,
  deactivateShop,
};

export default shopService;