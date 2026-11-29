import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  shopPath,
} from "./apiService";

const baseUrl = (shopId) =>
  shopPath(shopId, "product-aliases");

// Add multilingual product alias
export const addAlias = (shopId, data) =>
  apiPost(baseUrl(shopId), data);

// Update product alias
export const updateAlias = (
  shopId,
  aliasId,
  data
) =>
  apiPut(
    `${baseUrl(shopId)}/${aliasId}`,
    data
  );

// Delete product alias
export const deleteAlias = (
  shopId,
  aliasId
) =>
  apiDelete(
    `${baseUrl(shopId)}/${aliasId}`
  );

// Get aliases for a product
export const getProductAliases = (
  shopId,
  productId
) =>
  apiGet(
    `${baseUrl(shopId)}/product/${productId}`
  );

// Get aliases by language
export const getAliasesByLanguage = (
  shopId,
  productId,
  language
) =>
  apiGet(
    `${baseUrl(shopId)}/product/${productId}/language`,
    { language }
  );

// Search product by spoken name
export const findProductsBySpokenName = (
  shopId,
  spokenName,
  language = "ENGLISH"
) =>
  apiGet(
    `${baseUrl(shopId)}/search`,
    {
      spokenName,
      language,
    }
  );

const productAliasService = {
  addAlias,
  updateAlias,
  deleteAlias,
  getProductAliases,
  getAliasesByLanguage,
  findProductsBySpokenName,
};

export default productAliasService;