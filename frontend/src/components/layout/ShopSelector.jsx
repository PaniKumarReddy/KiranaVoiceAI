import {
  Store,
  ChevronDown,
} from "lucide-react";

import useShop from "../../hooks/useShop";
import useToast from "../../hooks/useToast";

export default function ShopSelector() {
  const {
    activeShops,
    selectedShop,
    selectShop,
    loading,
  } = useShop();

  const { showApiError } = useToast();

  const handleChange = (event) => {
    try {
      selectShop(event.target.value);
    } catch (error) {
      showApiError(
        error,
        "Unable to select shop."
      );
    }
  };

  return (
    <div className="kv-shop-selector">
      <div className="kv-shop-selector__icon">
        <Store size={20} strokeWidth={1.8} />
      </div>

      <div className="kv-shop-selector__content">
        <span className="kv-shop-selector__label">
          YOUR WORKSPACE
        </span>

        <div className="kv-shop-selector__control">
          <select
            aria-label="Select shop"
            value={selectedShop?.id ?? ""}
            onChange={handleChange}
            disabled={
              loading ||
              activeShops.length === 0
            }
          >
            {!selectedShop && (
              <option value="">
                {loading
                  ? "Loading shops..."
                  : "No active shop"}
              </option>
            )}

            {activeShops.map((shop) => (
              <option
                key={shop.id}
                value={shop.id}
              >
                {shop.shopName}
              </option>
            ))}
          </select>

          <ChevronDown size={14} />
        </div>
      </div>
    </div>
  );
}