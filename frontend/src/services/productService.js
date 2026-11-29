import {
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  shopPath,
} from "./apiService";

const baseUrl = (shopId) =>
  shopPath(shopId, "products");

// Create product
export const createProduct = (shopId, data) =>
  apiPost(baseUrl(shopId), data);

// Get all products
export const getAllProducts = (shopId) =>
  apiGet(baseUrl(shopId));

// Get active products
export const getActiveProducts = (shopId) =>
  apiGet(`${baseUrl(shopId)}/active`);

// Get product details
export const getProductById = (
  shopId,
  productId
) =>
  apiGet(`${baseUrl(shopId)}/${productId}`);

// Search products
export const searchProducts = (
  shopId,
  keyword
) =>
  apiGet(
    `${baseUrl(shopId)}/search`,
    { keyword }
  );

// Get products by category
export const getProductsByCategory = (
  shopId,
  categoryId
) =>
  apiGet(
    `${baseUrl(shopId)}/category/${categoryId}`
  );

// Get products by brand
export const getProductsByBrand = (
  shopId,
  brand
) =>
  apiGet(
    `${baseUrl(shopId)}/brand`,
    { brand }
  );

// Get products by barcode
export const getProductsByBarcode = (
  shopId,
  barcode
) =>
  apiGet(
    `${baseUrl(shopId)}/barcode`,
    { barcode }
  );

// Get low-stock products
export const getLowStockProducts = (shopId) =>
  apiGet(`${baseUrl(shopId)}/low-stock`);

// Get out-of-stock products
export const getOutOfStockProducts = (shopId) =>
  apiGet(`${baseUrl(shopId)}/out-of-stock`);

// Update product
export const updateProduct = (
  shopId,
  productId,
  data
) =>
  apiPut(
    `${baseUrl(shopId)}/${productId}`,
    data
  );

// Update product status
export const updateProductStatus = (
  shopId,
  productId,
  active
) =>
  apiPatch(
    `${baseUrl(shopId)}/${productId}/status`,
    null,
    {
      params: { active },
    }
  );

// Delete product
export const deleteProduct = (
  shopId,
  productId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${productId}`
  );

const productService = {
  createProduct,
  getAllProducts,
  getActiveProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  getProductsByBrand,
  getProductsByBarcode,
  getLowStockProducts,
  getOutOfStockProducts,
  updateProduct,
  updateProductStatus,
  deleteProduct,
};

export default productService;