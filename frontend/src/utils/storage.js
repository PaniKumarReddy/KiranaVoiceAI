import { STORAGE_KEYS } from "../constants/appConstants";

export const setStorageItem = (key, value) => {
  try {
    if (value === undefined || value === null) {
      localStorage.removeItem(key);
      return true;
    }

    localStorage.setItem(key, JSON.stringify(value));

    return true;
  } catch {
    return false;
  }
};

export const getStorageItem = (
  key,
  defaultValue = null
) => {
  try {
    const value = localStorage.getItem(key);

    return value === null
      ? defaultValue
      : JSON.parse(value);
  } catch {
    return defaultValue;
  }
};

export const removeStorageItem = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage may be unavailable.
  }
};

export const setAccessToken = (token) =>
  setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, token);

export const getAccessToken = () =>
  getStorageItem(STORAGE_KEYS.ACCESS_TOKEN);

export const setStoredUser = (user) =>
  setStorageItem(STORAGE_KEYS.USER, user);

export const getStoredUser = () =>
  getStorageItem(STORAGE_KEYS.USER);

export const setStoredShop = (shop) =>
  setStorageItem(STORAGE_KEYS.SHOP, shop);

export const getStoredShop = () =>
  getStorageItem(STORAGE_KEYS.SHOP);

export const setStoredLanguage = (language) =>
  setStorageItem(STORAGE_KEYS.LANGUAGE, language);

export const getStoredLanguage = () =>
  getStorageItem(STORAGE_KEYS.LANGUAGE, "ENGLISH");

export const clearAuthStorage = () => {
  removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN);
  removeStorageItem(STORAGE_KEYS.USER);
  removeStorageItem(STORAGE_KEYS.SHOP);
};