import {
  Trophy,
  Package,
} from "lucide-react";

import {
  formatCurrency,
  formatQuantity,
} from "../../utils/formatters";

export default function ReportTopProducts({
  products = [],
}) {
  const sortedProducts = [...products].sort(
    (a, b) =>
      Number(b.totalRevenue || 0) -
      Number(a.totalRevenue || 0)
  );

  return (
    <section className="kv-report-panel">
      <div className="kv-report-panel-heading">
        <div>
          <h2>Top-selling products</h2>

          <p>
            Best-performing products ranked
            by sales revenue.
          </p>
        </div>

        <Trophy size={23} />
      </div>

      {sortedProducts.length === 0 ? (
        <div className="kv-report-empty">
          <Package size={42} />

          <h3>No product sales available</h3>

          <p>
            Confirm customer bills to view
            your best-selling products.
          </p>
        </div>
      ) : (
        <div className="kv-report-table-wrapper">
          <table className="kv-report-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Quantity sold</th>
                <th>Sales revenue</th>
                <th>Gross profit</th>
              </tr>
            </thead>

            <tbody>
              {sortedProducts.map(
                (product, index) => (
                  <tr
                    key={
                      product.productId ||
                      `${product.productName}-${index}`
                    }
                  >
                    <td>
                      <span
                        className={`kv-report-rank ${
                          index === 0
                            ? "kv-report-rank--first"
                            : ""
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>

                    <td>
                      <div className="kv-report-product">
                        <span className="kv-report-product-icon">
                          <Package size={20} />
                        </span>

                        <strong>
                          {product.productName}
                        </strong>
                      </div>
                    </td>

                    <td>
                      {formatQuantity(
                        product.totalQuantitySold,
                        product.unit
                      )}
                    </td>

                    <td>
                      <strong>
                        {formatCurrency(
                          product.totalRevenue
                        )}
                      </strong>
                    </td>

                    <td
                      className={
                        Number(product.totalProfit) < 0
                          ? "kv-report-negative"
                          : "kv-report-positive"
                      }
                    >
                      {formatCurrency(
                        product.totalProfit
                      )}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}