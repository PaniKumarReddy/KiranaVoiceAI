import { useNavigate } from "react-router-dom";

import {
  Package,
  ArrowRight,
  TriangleAlert,
  CircleCheck,
} from "lucide-react";

import { ROUTES } from "../../constants/routes";

import {
  formatQuantity,
} from "../../utils/formatters";

export default function LowStockAlerts({
  products = [],
  totalCount = 0,
}) {
  const navigate = useNavigate();

  const sortedProducts = [...products].sort(
    (first, second) =>
      Number(first.stockQuantity) -
      Number(second.stockQuantity)
  );

  return (
    <section className="kv-dashboard-panel">
      <div className="kv-dashboard-panel__header">
        <div>
          <div className="kv-dashboard-panel__title">
            <h2>Low stock alerts</h2>

            {totalCount > 0 && (
              <span className="kv-dashboard-badge kv-dashboard-badge--warning">
                {totalCount}
              </span>
            )}
          </div>

          <p>Current inventory requiring attention.</p>
        </div>

        <TriangleAlert
          size={21}
          className="kv-stock-alert-icon"
        />
      </div>

      {sortedProducts.length === 0 ? (
        <div className="kv-dashboard-empty">
          <CircleCheck
            size={34}
            className="text-success"
          />

          <strong>No low-stock alerts</strong>

          <p>
            No products are currently below their
            configured stock thresholds.
          </p>
        </div>
      ) : (
        <div className="kv-dashboard-list">
          {sortedProducts.slice(0, 5).map((product) => {
            const outOfStock =
              Number(product.stockQuantity) <= 0;

            return (
              <div
                className="kv-stock-row"
                key={product.id}
              >
                <div className="kv-dashboard-item-icon">
                  <Package size={19} />
                </div>

                <div className="kv-dashboard-item-content">
                  <strong>{product.name}</strong>

                  <span>
                    Minimum:{" "}
                    {formatQuantity(
                      product.lowStockThreshold,
                      product.unit
                    )}
                  </span>
                </div>

                <div className="kv-stock-row__quantity">
                  <strong
                    className={
                      outOfStock
                        ? "text-error"
                        : "text-warning"
                    }
                  >
                    {formatQuantity(
                      product.stockQuantity,
                      product.unit
                    )}
                  </strong>

                  <span>
                    {outOfStock
                      ? "Out of stock"
                      : "Low stock"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className="kv-dashboard-panel__link"
        onClick={() => navigate(ROUTES.INVENTORY)}
      >
        View inventory

        <ArrowRight size={16} />
      </button>
    </section>
  );
}