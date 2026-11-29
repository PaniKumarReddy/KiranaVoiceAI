import axios from "axios";
import appConfig from "./appConfig";

import {
  getAccessToken,
  clearAuthStorage,
} from "../utils/storage";

export const AUTH_EXPIRED_EVENT = "kv:auth-expired";

const axiosInstance = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: appConfig.requestTimeout,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ==========================================
// REQUEST INTERCEPTOR
// ==========================================

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token && !config.skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error?.response?.status;

    const requestConfig = error?.config;

    if (
      status === 401 &&
      !requestConfig?.skipAuth &&
      getAccessToken()
    ) {
      const currentToken = getAccessToken();

      const requestToken =
        requestConfig?.headers?.Authorization;

      if (requestToken === `Bearer ${currentToken}`) {
        clearAuthStorage();

        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent(AUTH_EXPIRED_EVENT)
          );
        }
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;