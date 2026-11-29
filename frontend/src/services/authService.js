import {
  apiGet,
  apiPost,
  apiPatch,
} from "./apiService";

import {
  clearAuthStorage,
} from "../utils/storage";

const BASE_URL = "/auth";

// Register a new shop owner
export const register = (data) =>
  apiPost(
    `${BASE_URL}/register`,
    data,
    { skipAuth: true }
  );

// Login using email or mobile number
export const login = (data) =>
  apiPost(
    `${BASE_URL}/login`,
    data,
    { skipAuth: true }
  );

// Get authenticated user
export const getCurrentUser = () =>
  apiGet(`${BASE_URL}/me`);

// Update preferred language
export const updatePreferredLanguage = (language) =>
  apiPatch(
    `${BASE_URL}/language`,
    null,
    {
      params: { language },
    }
  );

// Check backend availability
export const checkBackendHealth = () =>
  apiGet(
    "/health",
    {},
    { skipAuth: true }
  );

// Client-side logout
export const logout = () => {
  clearAuthStorage();
};

const authService = {
  register,
  login,
  getCurrentUser,
  updatePreferredLanguage,
  checkBackendHealth,
  logout,
};

export default authService;