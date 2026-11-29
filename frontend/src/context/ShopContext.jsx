import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import useAuth from "../hooks/useAuth";
import shopService from "../services/shopService";

import {
  getStoredShop,
  setStoredShop,
} from "../utils/storage";

export const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestVersion = useRef(0);

  const userId = user?.id;

  const loadShops = useCallback(async () => {
    const version = ++requestVersion.current;

    if (!isAuthenticated || !userId) {
      setShops([]);
      setSelectedShop(null);
      setLoading(false);
      setError(null);
      return [];
    }

    setLoading(true);
    setError(null);

    try {
      const response =
        await shopService.getMyShops();

      if (version !== requestVersion.current) {
        return [];
      }

      const allShops = Array.isArray(response)
        ? response
        : [];

      const activeShops = allShops.filter(
        (shop) => shop.active !== false
      );

      const storedShop = getStoredShop();

      const preferredShop = activeShops.find(
        (shop) =>
          String(shop.id) === String(storedShop?.id)
      );

      const currentShop =
        preferredShop || activeShops[0] || null;

      setShops(allShops);
      setSelectedShop(currentShop);
      setStoredShop(currentShop);

      return allShops;
    } catch (err) {
      if (version === requestVersion.current) {
        setError(err);
      }

      return [];
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!authLoading) {
      loadShops();
    }

    return () => {
      requestVersion.current += 1;
    };
  }, [authLoading, loadShops]);

  const selectShop = useCallback(
    (shopId) => {
      const shop = shops.find(
        (item) =>
          String(item.id) === String(shopId) &&
          item.active !== false
      );

      if (!shop) {
        throw new Error(
          "Selected shop is unavailable."
        );
      }

      setSelectedShop(shop);
      setStoredShop(shop);

      return shop;
    },
    [shops]
  );

  const createShop = useCallback(
    async (data) => {
      const shop = await shopService.createShop(data);

      await loadShops();

      return shop;
    },
    [loadShops]
  );

  const updateShop = useCallback(
    async (shopId, data) => {
      const updatedShop =
        await shopService.updateShop(shopId, data);

      await loadShops();

      return updatedShop;
    },
    [loadShops]
  );

  const deactivateShop = useCallback(
    async (shopId) => {
      await shopService.deactivateShop(shopId);

      await loadShops();
    },
    [loadShops]
  );

  const activeShops = useMemo(
    () => shops.filter(
      (shop) => shop.active !== false
    ),
    [shops]
  );

  const value = useMemo(
    () => ({
      shops,
      activeShops,
      selectedShop,

      shopId: selectedShop?.id ?? null,
      shopName: selectedShop?.shopName ?? "",

      hasShop: Boolean(selectedShop),
      loading: authLoading || loading,
      error,

      selectShop,
      createShop,
      updateShop,
      deactivateShop,

      refreshShops: loadShops,
    }),
    [
      shops,
      activeShops,
      selectedShop,
      authLoading,
      loading,
      error,
      selectShop,
      createShop,
      updateShop,
      deactivateShop,
      loadShops,
    ]
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
}