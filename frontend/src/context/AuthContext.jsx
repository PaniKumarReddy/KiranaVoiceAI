import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import authService from "../services/authService";

import {
  getAccessToken,
  setAccessToken,
  setStoredUser,
  setStoredShop,
  getStoredShop,
  clearAuthStorage,
} from "../utils/storage";

import {
  AUTH_EXPIRED_EVENT,
} from "../config/axiosConfig";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    () => getAccessToken()
  );

  const [initialShops, setInitialShops] = useState([]);

  const [loading, setLoading] = useState(true);

  const [authError, setAuthError] = useState(null);

  const authVersion = useRef(0);

  const clearSession = useCallback(() => {
    authVersion.current += 1;

    clearAuthStorage();

    setUser(null);
    setToken(null);
    setInitialShops([]);
    setAuthError(null);
    setLoading(false);
  }, []);

  const restoreSession = useCallback(async () => {
    const version = ++authVersion.current;

    const storedToken = getAccessToken();

    if (!storedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setAuthError(null);

    try {
      const currentUser =
        await authService.getCurrentUser();

      if (version !== authVersion.current) {
        return;
      }

      if (!currentUser?.id) {
        clearSession();
        return;
      }

      setStoredUser(currentUser);

      setUser(currentUser);
      setToken(storedToken);
    } catch (error) {
      if (version !== authVersion.current) {
        return;
      }

      const status = error?.response?.status;

      if (status === 401 || status === 403) {
        clearSession();
      } else {
        setAuthError(error);
      }
    } finally {
      if (version === authVersion.current) {
        setLoading(false);
      }
    }
  }, [clearSession]);

  useEffect(() => {
    restoreSession();

    return () => {
      authVersion.current += 1;
    };
  }, [restoreSession]);

  useEffect(() => {
    const handleExpiredSession = () => {
      clearSession();
    };

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      handleExpiredSession
    );

    return () => {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        handleExpiredSession
      );
    };
  }, [clearSession]);

  const applyAuthResponse = useCallback((response) => {
    if (
      !response?.accessToken ||
      !response?.user?.id
    ) {
      throw new Error(
        "Invalid authentication response."
      );
    }

    authVersion.current += 1;

    clearAuthStorage();

    const stored = setAccessToken(
      response.accessToken
    );

    if (!stored) {
      throw new Error(
        "Unable to save your login session. Enable browser storage and try again."
      );
    }

    setStoredUser(response.user);

    const shops = Array.isArray(response.shops)
      ? response.shops
      : [];

    const defaultShop = shops.find(
      (shop) => shop.active !== false
    );

    if (defaultShop) {
      setStoredShop(defaultShop);
    }

    setToken(response.accessToken);
    setUser(response.user);
    setInitialShops(shops);
    setAuthError(null);
    setLoading(false);

    return response;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const response =
        await authService.login(credentials);

      return applyAuthResponse(response);
    },
    [applyAuthResponse]
  );

  const register = useCallback(
    async (data) => {
      const response =
        await authService.register(data);

      return applyAuthResponse(response);
    },
    [applyAuthResponse]
  );

  const logout = useCallback(() => {
    authService.logout();
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const version = authVersion.current;

    const currentUser =
      await authService.getCurrentUser();

    if (version !== authVersion.current) {
      return null;
    }

    setStoredUser(currentUser);
    setUser(currentUser);

    return currentUser;
  }, []);

  const updateUser = useCallback((updatedUser) => {
    if (!updatedUser?.id) return;

    setUser(updatedUser);
    setStoredUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      initialShops,
      loading,
      authError,

      isAuthenticated: Boolean(user && token),

      login,
      register,
      logout,
      refreshUser,
      updateUser,
      restoreSession,

      getInitialShop: getStoredShop,
    }),
    [
      user,
      token,
      initialShops,
      loading,
      authError,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
      restoreSession,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}