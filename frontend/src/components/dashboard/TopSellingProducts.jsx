import { useNavigate } from "react-router-dom";

import {
  Trophy,
  Package,
  ArrowRight,
} from "lucide-react";

import {
  formatCurrency,
  formatQuantity,
} from "../../utils/formatters";

import { ROUTES } from "../../constants/routes";

export default function TopSellingProducts({
  products = [],
}) {
  const navigate = useNavigate();

  const topProducts = [...products]
    .sort(
      (first, second) =>
        Number(second.totalRevenue) -
        Number(first.totalRevenue)
    )
    .slice(0, 5);

  const highestRevenue = Math.max(
    0,
    ...topProducts.map(
      (product) => Number(product.totalRevenue) || 0
    )
  );

  return (
    <section className="kv-dashboard-panel">
      <div className="kv-dashboard-panel__header">
        <div>
          <h2>Top-selling products</h2>

          <p>Best performers by sales revenue.</p>
        </div>

        <Trophy
          size={21}
          className="text-success"
        />
      </div>

      {topProducts.length === 0 ? (
        <div className="kv-dashboard-empty">
          <Package size={34} />

          <strong>No product sales yet</strong>

          <p>
            Your best-selling products will appear
            after completing customer transactions.
          </p>
        </div>
      ) : (
        <div className="kv-top-products">
          {topProducts.map((product, index) => {
            const percentage =
              highestRevenue > 0
                ? Math.min(
                    100,
                    Math.max(
                      0,
                      (Number(product.totalRevenue) /
                        highestRevenue) *
                        100
                    )
                  )
                : 0;

            return (
              <div
                className="kv-top-product"
                key={product.productId}
              >
                <div className="kv-top-product__header">
                  <span className="kv-top-product__rank">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="kv-dashboard-item-content">
                    <strong>
                      {product.productName}
                    </strong>

                    <span>
                      {formatQuantity(
                        product.totalQuantitySold,
                        product.unit
                      )}{" "}
                      sold
                    </span>
                  </div>

                  <strong className="kv-top-product__revenue">
                    {formatCurrency(
                      product.totalRevenue
                    )}
                  </strong>
                </div>

                <div
                  className="kv-top-product__track"
                  role="progressbar"
                  aria-label={`${product.productName} relative revenue`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(percentage)}
                >
                  <div
                    className="kv-top-product__bar"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className="kv-dashboard-panel__link"
        onClick={() => navigate(ROUTES.REPORTS)}
      >
        View sales reports

        <ArrowRight size={16} />
      </button>
    </section>
  );
}