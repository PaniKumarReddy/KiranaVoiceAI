import {
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  shopPath,
} from "./apiService";

const baseUrl = (shopId) =>
  shopPath(shopId, "categories");

// Create category
export const createCategory = (shopId, data) =>
  apiPost(baseUrl(shopId), data);

// Get all categories
export const getAllCategories = (shopId) =>
  apiGet(baseUrl(shopId));

// Get active categories
export const getActiveCategories = (shopId) =>
  apiGet(`${baseUrl(shopId)}/active`);

// Get category details
export const getCategoryById = (
  shopId,
  categoryId
) =>
  apiGet(`${baseUrl(shopId)}/${categoryId}`);

// Update category
export const updateCategory = (
  shopId,
  categoryId,
  data
) =>
  apiPut(
    `${baseUrl(shopId)}/${categoryId}`,
    data
  );

// Update category status
export const updateCategoryStatus = (
  shopId,
  categoryId,
  active
) =>
  apiPatch(
    `${baseUrl(shopId)}/${categoryId}/status`,
    null,
    {
      params: { active },
    }
  );

// Delete category
export const deleteCategory = (
  shopId,
  categoryId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${categoryId}`
  );

const categoryService = {
  createCategory,
  getAllCategories,
  getActiveCategories,
  getCategoryById,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
};

export default categoryService;