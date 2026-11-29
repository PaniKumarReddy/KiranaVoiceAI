import axiosInstance from "../config/axiosConfig";

const unwrapResponse = (response) => {
  const body = response.data;

  if (
    body &&
    typeof body === "object" &&
    typeof body.success === "boolean"
  ) {
    if (!body.success) {
      const error = new Error(
        body.message || "Request failed."
      );

      error.response = response;

      throw error;
    }

    return body.data;
  }

  return body;
};

export const apiGet = async (
  url,
  params = {},
  config = {}
) => {
  const response = await axiosInstance.get(url, {
    ...config,
    params,
  });

  return unwrapResponse(response);
};

export const apiPost = async (
  url,
  data = null,
  config = {}
) => {
  const response = await axiosInstance.post(
    url,
    data,
    config
  );

  return unwrapResponse(response);
};

export const apiPut = async (
  url,
  data,
  config = {}
) => {
  const response = await axiosInstance.put(
    url,
    data,
    config
  );

  return unwrapResponse(response);
};

export const apiPatch = async (
  url,
  data = null,
  config = {}
) => {
  const response = await axiosInstance.patch(
    url,
    data,
    config
  );

  return unwrapResponse(response);
};

export const apiDelete = async (
  url,
  config = {}
) => {
  const response = await axiosInstance.delete(
    url,
    config
  );

  return unwrapResponse(response);
};

export const shopPath = (shopId, resource = "") => {
  const id = Number(shopId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("A valid shop ID is required.");
  }

  const path = `/shops/${id}`;

  return resource
    ? `${path}/${resource.replace(/^\/+/, "")}`
    : path;
};

export const apiService = {
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: apiPatch,
  delete: apiDelete,
};

export default apiService;