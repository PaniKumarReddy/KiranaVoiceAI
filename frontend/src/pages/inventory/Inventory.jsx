import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Warehouse,
  Package,
  PackagePlus,
  PackageX,
  TriangleAlert,
  IndianRupee,
  Search,
  RefreshCw,
  Download,
  History,
  LayoutGrid,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";

import StockUpdateModal from "../../components/inventory/StockUpdateModal";

import StockMovementHistory from "../../components/inventory/StockMovementHistory";

import useShop from "../../hooks/useShop";

import { getAllProducts } from "../../services/productService";

import {
  getTotalInventoryValue,
  getTotalInventorySellingValue,
} from "../../services/inventoryService";

import {
  formatCurrency,
  formatQuantity,
  formatApiDate,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import { ROUTES } from "../../constants/routes";

import "../../styles/inventory.css";

function getStockStatus(product) {
  const stock = Number(product.stockQuantity || 0);
  const threshold = Number(
    product.lowStockThreshold || 0
  );

  if (stock <= 0) return "OUT_OF_STOCK";
  if (stock <= threshold) return "LOW_STOCK";

  return "IN_STOCK";
}

function csvCell(value) {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export default function Inventory() {
  const { shopId } = useShop();

  return (
    <InventoryWorkspace
      key={shopId || "none"}
      shopId={shopId}
    />
  );
}

function InventoryWorkspace({ shopId }) {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [purchaseValue, setPurchaseValue] =
    useState(0);

  const [sellingValue, setSellingValue] =
    useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [stockFilter, setStockFilter] =
    useState("ALL");

  const [activeTab, setActiveTab] =
    useState("OVERVIEW");

  const [historyProductId, setHistoryProductId] =
    useState(null);

  const [modalOpen, setModalOpen] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [page, setPage] = useState(1);

  const pageSize = 10;

  const refresh = () =>
    setRefreshKey((value) => value + 1);

  useEffect(() => {
    let active = true;

    setError("");

    if (!shopId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);

      try {
        const [
          productData,
          purchaseData,
          sellingData,
        ] = await Promise.all([
          getAllProducts(shopId),
          getTotalInventoryValue(shopId),
          getTotalInventorySellingValue(shopId),
        ]);

        if (!active) return;

        setProducts(productData || []);
        setPurchaseValue(Number(purchaseData || 0));
        setSellingValue(Number(sellingData || 0));
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(
              err,
              "Unable to load inventory."
            )
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, refreshKey]);

  const activeProducts = useMemo(
    () =>
      products.filter(
        (product) => product.active !== false
      ),
    [products]
  );

  const lowStockProducts = useMemo(
    () =>
      activeProducts.filter(
        (product) =>
          getStockStatus(product) === "LOW_STOCK"
      ),
    [activeProducts]
  );

  const outOfStockProducts = useMemo(
    () =>
      activeProducts.filter(
        (product) =>
          getStockStatus(product) === "OUT_OF_STOCK"
      ),
    [activeProducts]
  );

  const categories = useMemo(
    () =>
      [
        ...new Set(
          products
            .map((product) => product.categoryName)
            .filter(Boolean)
        ),
      ].sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products
      .filter((product) => {
        const matchesSearch =
          !keyword ||
          [
            product.name,
            product.brand,
            product.categoryName,
            product.barcode,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        const matchesCategory =
          category === "ALL" ||
          product.categoryName === category;

        const status = getStockStatus(product);

        const matchesStock =
          stockFilter === "ALL" ||
          (
            stockFilter === "INACTIVE" &&
            product.active === false
          ) ||
          (
            product.active !== false &&
            stockFilter === status
          );

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStock
        );
      })
      .sort((a, b) =>
        String(a.name || "").localeCompare(
          String(b.name || "")
        )
      );
  }, [products, search, category, stockFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;

  const openStockModal = (product = null) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const closeStockModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  const openHistory = (productId = null) => {
    setHistoryProductId(productId);
    setActiveTab("HISTORY");
  };

  const selectStockFilter = (filter) => {
    setStockFilter(filter);
    setPage(1);
    setActiveTab("OVERVIEW");
  };

  const exportInventory = () => {
    const headers = [
      "Product",
      "Brand",
      "Category",
      "Unit",
      "Available Stock",
      "Low Stock Threshold",
      "Purchase Price",
      "Selling Price",
      "Purchase Value",
      "Stock Status",
    ];

    const rows = filteredProducts.map((product) => [
      product.name,
      product.brand || "",
      product.categoryName || "",
      product.unit,
      product.stockQuantity,
      product.lowStockThreshold,
      product.purchasePrice,
      product.sellingPrice,
      (
        Number(product.stockQuantity || 0) *
        Number(product.purchasePrice || 0)
      ).toFixed(2),
      product.active === false
        ? "INACTIVE"
        : getStockStatus(product),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
      `kiranavoice-inventory-${formatApiDate()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  };

  const stats = [
    {
      label: "Inventory purchase value",
      value: formatCurrency(purchaseValue),
      icon: Warehouse,
      description: "Purchase value of available stock",
      primary: true,
    },
    {
      label: "Potential selling value",
      value: formatCurrency(sellingValue),
      icon: IndianRupee,
      description: "Selling value of active inventory",
    },
    {
      label: "Low-stock products",
      value: lowStockProducts.length,
      icon: TriangleAlert,
      description: "Products requiring restocking",
      status: "warning",
      filter: "LOW_STOCK",
    },
    {
      label: "Out-of-stock products",
      value: outOfStockProducts.length,
      icon: PackageX,
      description: "Products with zero stock",
      status: "danger",
      filter: "OUT_OF_STOCK",
    },
  ];

  return (
    <div className="kv-inv-page">
      <PageHeader
        eyebrow="STOCK MANAGEMENT"
        title="Inventory"
        description="Manage available stock, restocking and inventory movements."
        actions={
          <div className="kv-inv-actions">
            <button
              className="kv-inv-button kv-inv-button--secondary"
              disabled={
                loading ||
                Boolean(error) ||
                filteredProducts.length === 0
              }
              onClick={exportInventory}
            >
              <Download size={17} />
              Export
            </button>

            <button
              className="kv-inv-button"
              disabled={
                loading ||
                Boolean(error) ||
                activeProducts.length === 0
              }
              onClick={() => openStockModal()}
            >
              <PackagePlus size={18} />
              Update stock
            </button>
          </div>
        }
      />

      <div className="kv-inv-stats">
        {stats.map(
          ({
            label,
            value,
            icon: Icon,
            description,
            primary,
            status,
            filter,
          }) => (
            <div
              key={label}
              className={`kv-inv-stat ${
                primary
                  ? "kv-inv-stat--primary"
                  : ""
              }`}
            >
              <div className="kv-inv-stat-heading">
                <span>{label}</span>

                <Icon
                  size={21}
                  className={
                    status
                      ? `kv-inv-${status}`
                      : ""
                  }
                />
              </div>

              <strong
                className={
                  status
                    ? `kv-inv-${status}`
                    : ""
                }
              >
                {loading || error || !shopId
                  ? "—"
                  : value}
              </strong>

              <small>{description}</small>

              {filter && (
                <button
                  className="kv-inv-link"
                  disabled={loading || Boolean(error)}
                  onClick={() =>
                    selectStockFilter(filter)
                  }
                >
                  View products
                </button>
              )}
            </div>
          )
        )}
      </div>

      {!loading &&
        !error &&
        (
          lowStockProducts.length > 0 ||
          outOfStockProducts.length > 0
        ) && (
          <div className="kv-inv-alert">
            <div className="kv-inv-alert-icon">
              <TriangleAlert size={23} />
            </div>

            <div className="kv-inv-alert-content">
              <strong>Inventory needs attention</strong>

              <p>
                {lowStockProducts.length} products are
                running low and{" "}
                {outOfStockProducts.length} products
                are out of stock.
              </p>
            </div>

            <button
              className="kv-inv-button kv-inv-button--secondary"
              onClick={() => openStockModal()}
            >
              Restock products
            </button>
          </div>
        )}

      <div
        className="kv-inv-tabs"
        role="tablist"
        aria-label="Inventory views"
      >
        <button
          role="tab"
          aria-selected={activeTab === "OVERVIEW"}
          className={
            activeTab === "OVERVIEW"
              ? "is-active"
              : ""
          }
          onClick={() => setActiveTab("OVERVIEW")}
        >
          <LayoutGrid size={18} />
          Stock overview
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "HISTORY"}
          className={
            activeTab === "HISTORY"
              ? "is-active"
              : ""
          }
          onClick={() => openHistory()}
        >
          <History size={18} />
          Movement history
        </button>
      </div>

      {activeTab === "OVERVIEW" ? (
        <section className="kv-inv-panel">
          <div className="kv-inv-panel-header">
            <div>
              <h2>Stock overview</h2>

              <p>
                Monitor product quantities and stock
                availability.
              </p>
            </div>

            <button
              className="kv-inv-icon-button"
              disabled={loading}
              aria-label="Refresh inventory"
              onClick={refresh}
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="kv-inv-toolbar">
            <div className="kv-inv-search">
              <Search size={18} />

              <input
                value={search}
                aria-label="Search inventory"
                placeholder="Search product, brand or barcode..."
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              value={category}
              aria-label="Category filter"
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">
                All categories
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              aria-label="Stock status filter"
              onChange={(event) =>
                selectStockFilter(event.target.value)
              }
            >
              <option value="ALL">All products</option>
              <option value="IN_STOCK">In stock</option>
              <option value="LOW_STOCK">Low stock</option>
              <option value="OUT_OF_STOCK">
                Out of stock
              </option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {loading ? (
            <div className="kv-inv-empty">
              <LoaderCircle
                size={36}
                className="kv-inv-spin"
              />

              <h3>Loading inventory...</h3>
            </div>
          ) : error ? (
            <div className="kv-inv-empty">
              <TriangleAlert size={36} />

              <h3>Unable to load inventory</h3>

              <p>{error}</p>

              <button
                className="kv-inv-button"
                onClick={refresh}
              >
                Retry
              </button>
            </div>
          ) : !shopId ? (
            <div className="kv-inv-empty">
              <Warehouse size={42} />

              <h3>No active shop selected</h3>

              <p>
                Select or create a shop before managing
                inventory.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="kv-inv-empty">
              <Package size={42} />

              <h3>No products found</h3>

              <p>
                Add products or change the current
                inventory filters.
              </p>

              {products.length === 0 && (
                <button
                  className="kv-inv-button"
                  onClick={() =>
                    navigate(ROUTES.PRODUCTS)
                  }
                >
                  <Plus size={18} />
                  Manage products
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="kv-inv-table-wrapper">
                <table className="kv-inv-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Available stock</th>
                      <th>Low-stock threshold</th>
                      <th>Purchase price</th>
                      <th>Stock value</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts
                      .slice(offset, offset + pageSize)
                      .map((product) => {
                        const status =
                          getStockStatus(product);

                        const stock = Number(
                          product.stockQuantity || 0
                        );

                        const threshold = Number(
                          product.lowStockThreshold || 0
                        );

                        const progress = Math.min(
                          100,
                          (
                            stock /
                            Math.max(threshold * 3, 1)
                          ) * 100
                        );

                        const stockValue =
                          stock *
                          Number(
                            product.purchasePrice || 0
                          );

                        const statusLabel =
                          product.active === false
                            ? "Inactive"
                            : status === "OUT_OF_STOCK"
                              ? "Out of stock"
                              : status === "LOW_STOCK"
                                ? "Low stock"
                                : "In stock";

                        const statusClass =
                          product.active === false
                            ? ""
                            : status === "OUT_OF_STOCK"
                              ? "danger"
                              : status === "LOW_STOCK"
                                ? "warning"
                                : "success";

                        return (
                          <tr key={product.id}>
                            <td>
                              <div className="kv-inv-product">
                                <div className="kv-inv-product-icon">
                                  <Package size={21} />
                                </div>

                                <div>
                                  <strong>
                                    {product.name}
                                  </strong>

                                  <small>
                                    {product.brand ||
                                      "No brand"}
                                  </small>
                                </div>
                              </div>
                            </td>

                            <td>
                              {product.categoryName ||
                                "Uncategorized"}
                            </td>

                            <td>
                              <div className="kv-inv-stock-cell">
                                <strong>
                                  {formatQuantity(
                                    stock,
                                    product.unit
                                  )}
                                </strong>

                                <div
                                  className="kv-inv-progress"
                                  title="Stock relative to three times the low-stock threshold"
                                >
                                  <div
                                    className={`kv-inv-progress-fill ${
                                      statusClass
                                        ? `is-${statusClass}`
                                        : ""
                                    }`}
                                    style={{
                                      width: `${progress}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </td>

                            <td>
                              {formatQuantity(
                                threshold,
                                product.unit
                              )}
                            </td>

                            <td>
                              {formatCurrency(
                                product.purchasePrice
                              )}
                            </td>

                            <td>
                              <strong>
                                {formatCurrency(
                                  stockValue
                                )}
                              </strong>
                            </td>

                            <td>
                              <span
                                className={`kv-inv-badge ${
                                  statusClass
                                    ? `kv-inv-badge--${statusClass}`
                                    : ""
                                }`}
                              >
                                {statusLabel}
                              </span>
                            </td>

                            <td>
                              <div className="kv-inv-actions">
                                <button
                                  className="kv-inv-icon-button"
                                  title="View stock history"
                                  aria-label={`View ${product.name} stock history`}
                                  onClick={() =>
                                    openHistory(
                                      product.id
                                    )
                                  }
                                >
                                  <History size={17} />
                                </button>

                                <button
                                  className="kv-inv-button"
                                  disabled={
                                    product.active === false
                                  }
                                  onClick={() =>
                                    openStockModal(
                                      product
                                    )
                                  }
                                >
                                  <PackagePlus size={16} />
                                  Update
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>

              <div className="kv-inv-pagination">
                <span>
                  {filteredProducts.length} products
                </span>

                <div className="kv-inv-actions">
                  <button
                    className="kv-inv-icon-button"
                    disabled={currentPage <= 1}
                    aria-label="Previous page"
                    onClick={() =>
                      setPage(currentPage - 1)
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span>
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    className="kv-inv-icon-button"
                    disabled={
                      currentPage >= totalPages
                    }
                    aria-label="Next page"
                    onClick={() =>
                      setPage(currentPage + 1)
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      ) : (
        <>
          {historyProductId && (
            <div className="kv-inv-history-filter">
              <span>
                Showing movements for{" "}
                <strong>
                  {
                    products.find(
                      (item) =>
                        item.id === historyProductId
                    )?.name
                  }
                </strong>
              </span>

              <button
                className="kv-inv-link"
                onClick={() =>
                  setHistoryProductId(null)
                }
              >
                Show all products
              </button>
            </div>
          )}

          <StockMovementHistory
            key={historyProductId || "all"}
            shopId={shopId}
            refreshKey={refreshKey}
            productId={historyProductId}
          />
        </>
      )}

      {modalOpen && (
        <StockUpdateModal
          shopId={shopId}
          products={activeProducts}
          selectedProduct={selectedProduct}
          onClose={closeStockModal}
          onSuccess={refresh}
        />
      )}
    </div>
  );
}