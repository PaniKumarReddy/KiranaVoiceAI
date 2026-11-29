import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  Plus,
  Search,
  Package,
  PackageX,
  CircleCheck,
  TriangleAlert,
  Pencil,
  Trash2,
  Languages,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Tags,
  Power,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";

import StatCard from "../../components/dashboard/StatCard";

import ProductForm from "../../components/products/ProductForm";

import ProductAliases from "../../components/products/ProductAliases";

import useShop from "../../hooks/useShop";

import {
  getAllProducts,
  createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct,
} from "../../services/productService";

import {
  getAllCategories,
} from "../../services/categoryService";

import {
  formatCurrency,
  formatQuantity,
  formatPercentage,
  formatNumber,
} from "../../utils/formatters";

import {
  getErrorMessage,
} from "../../utils/helpers";

import { ROUTES } from "../../constants/routes";

import "../../styles/catalog.css";

export default function Products() {
  const navigate = useNavigate();

  const { shopId } = useShop();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState("ALL");

  const [stockFilter, setStockFilter] =
    useState("ALL");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [sort, setSort] = useState("NAME_ASC");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState(null);

  const [aliasProduct, setAliasProduct] =
    useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (!shopId) {
      setLoading(false);
      setProducts([]);
      setCategories([]);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      setProducts([]);
      setCategories([]);

      try {
        const [productData, categoryData] =
          await Promise.all([
            getAllProducts(shopId),
            getAllCategories(shopId),
          ]);

        if (!active) return;

        setProducts(productData || []);
        setCategories(categoryData || []);
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load products."
          )
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [shopId, refreshKey]);

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      setEditingProduct(null);
      setFormOpen(true);

      const updated = new URLSearchParams(searchParams);

      updated.delete("action");

      setSearchParams(updated, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const activeProducts = products.filter(
    (product) => product.active
  );

  const lowStockProducts = activeProducts.filter(
    (product) =>
      Number(product.stockQuantity) > 0 &&
      Number(product.stockQuantity) <=
        Number(product.lowStockThreshold)
  );

  const outOfStockProducts = activeProducts.filter(
    (product) => Number(product.stockQuantity) <= 0
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        !keyword ||
        [
          product.name,
          product.brand,
          product.barcode,
          product.categoryName,
          ...(product.aliases || []).map(
            (alias) => alias.aliasName
          ),
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        );

      const matchesCategory =
        categoryFilter === "ALL" ||
        (
          categoryFilter === "NONE"
            ? !product.categoryId
            : String(product.categoryId) === categoryFilter
        );

      const quantity = Number(product.stockQuantity);
      const threshold = Number(product.lowStockThreshold);

      const matchesStock =
        stockFilter === "ALL" ||
        (stockFilter === "AVAILABLE" && quantity > 0) ||
        (
          stockFilter === "LOW" &&
          quantity > 0 &&
          quantity <= threshold
        ) ||
        (stockFilter === "OUT" && quantity <= 0);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && product.active) ||
        (statusFilter === "INACTIVE" && !product.active);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock &&
        matchesStatus
      );
    });

    return filtered.sort((first, second) => {
      switch (sort) {
        case "NAME_DESC":
          return second.name.localeCompare(first.name);

        case "PRICE_ASC":
          return (
            Number(first.sellingPrice) -
            Number(second.sellingPrice)
          );

        case "PRICE_DESC":
          return (
            Number(second.sellingPrice) -
            Number(first.sellingPrice)
          );

        case "STOCK_ASC":
          return (
            Number(first.stockQuantity) -
            Number(second.stockQuantity)
          );

        case "NEWEST":
          return (
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime()
          );

        default:
          return first.name.localeCompare(second.name);
      }
    });
  }, [
    products,
    search,
    categoryFilter,
    stockFilter,
    statusFilter,
    sort,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * pageSize;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + pageSize
  );

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("ALL");
    setStockFilter("ALL");
    setStatusFilter("ALL");
    setSort("NAME_ASC");
    setPage(1);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingProduct(null);
  };

  const saveProduct = async (payload) => {
    if (!shopId) {
      throw new Error("Select a shop first.");
    }

    if (editingProduct) {
      await updateProduct(
        shopId,
        editingProduct.id,
        payload
      );

      toast.success("Product updated successfully.");
    } else {
      await createProduct(shopId, payload);

      toast.success("Product added successfully.");
    }

    closeForm();
    refresh();
  };

  const toggleStatus = async (product) => {
    if (busyId !== null) return;

    const nextStatus = !product.active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} "${product.name}"?`
    );

    if (!confirmed) return;

    setBusyId(product.id);

    try {
      await updateProductStatus(
        shopId,
        product.id,
        nextStatus
      );

      toast.success(
        nextStatus
          ? "Product activated."
          : "Product deactivated."
      );

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to change product status."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = async (product) => {
    if (busyId !== null) return;

    const confirmed = window.confirm(
      `Remove "${product.name}" from your active catalogue? Existing transaction records will be retained.`
    );

    if (!confirmed) return;

    setBusyId(product.id);

    try {
      await deleteProduct(shopId, product.id);

      toast.success("Product removed from active catalogue.");

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to remove product."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="kv-catalog-page">
      <PageHeader
        eyebrow="BUSINESS MANAGEMENT"
        title="Products"
        description="Manage your shop's products, pricing and inventory."
        actions={
          <div className="kv-catalog-actions">
            <button
              type="button"
              className="kv-catalog-button kv-catalog-button--secondary"
              onClick={() => navigate(ROUTES.CATEGORIES)}
            >
              <Tags size={17} />
              Categories
            </button>

            <button
              type="button"
              className="kv-catalog-button"
              disabled={!shopId || loading}
              onClick={openCreate}
            >
              <Plus size={18} />
              Add product
            </button>
          </div>
        }
      />

      {!shopId ? (
        <div className="kv-catalog-panel kv-catalog-empty">
          <Package size={35} />
          <strong>No shop selected</strong>
          <p>Select a shop to manage products.</p>
        </div>
      ) : (
        <>
          <div className="kv-catalog-stats">
            <StatCard
              title="Total products"
              value={loading ? "—" : formatNumber(products.length)}
              icon={Package}
              variant="primary"
              description="All registered products"
              onClick={clearFilters}
            />

            <StatCard
              title="Active products"
              value={loading ? "—" : formatNumber(activeProducts.length)}
              icon={CircleCheck}
              description="Available in your catalogue"
              onClick={() => {
                clearFilters();
                setStatusFilter("ACTIVE");
              }}
            />

            <StatCard
              title="Low stock"
              value={loading ? "—" : formatNumber(lowStockProducts.length)}
              icon={TriangleAlert}
              valueColor="warning"
              description="Active products requiring restock"
              onClick={() => {
                clearFilters();
                setStatusFilter("ACTIVE");
                setStockFilter("LOW");
              }}
            />

            <StatCard
              title="Out of stock"
              value={loading ? "—" : formatNumber(outOfStockProducts.length)}
              icon={PackageX}
              valueColor="error"
              description="Active products with zero stock"
              onClick={() => {
                clearFilters();
                setStatusFilter("ACTIVE");
                setStockFilter("OUT");
              }}
            />
          </div>

          <section className="kv-catalog-panel">
            <div className="kv-catalog-panel__header">
              <div>
                <h2>Product catalogue</h2>

                <p>
                  Search, filter and manage your products.
                </p>
              </div>

              <button
                type="button"
                className="kv-catalog-icon"
                onClick={refresh}
                disabled={loading}
                aria-label="Refresh products"
                title="Refresh products"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "kv-catalog-spin" : ""}
                />
              </button>
            </div>

            <div className="kv-catalog-toolbar">
              <div className="kv-catalog-search">
                <Search size={18} />

                <input
                  value={search}
                  onChange={(event) =>
                    changeFilter(setSearch, event.target.value)
                  }
                  placeholder="Search name, brand, barcode..."
                  aria-label="Search products"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) =>
                  changeFilter(setCategoryFilter, event.target.value)
                }
                aria-label="Filter by category"
              >
                <option value="ALL">All categories</option>
                <option value="NONE">Uncategorized</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(event) =>
                  changeFilter(setStockFilter, event.target.value)
                }
                aria-label="Filter by stock"
              >
                <option value="ALL">All stock</option>
                <option value="AVAILABLE">In stock</option>
                <option value="LOW">Low stock</option>
                <option value="OUT">Out of stock</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) =>
                  changeFilter(setStatusFilter, event.target.value)
                }
                aria-label="Filter by status"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              <select
                value={sort}
                onChange={(event) =>
                  changeFilter(setSort, event.target.value)
                }
                aria-label="Sort products"
              >
                <option value="NAME_ASC">Name: A–Z</option>
                <option value="NAME_DESC">Name: Z–A</option>
                <option value="PRICE_ASC">Price: Low to high</option>
                <option value="PRICE_DESC">Price: High to low</option>
                <option value="STOCK_ASC">Lowest stock</option>
                <option value="NEWEST">Newest first</option>
              </select>

              <button
                type="button"
                className="kv-catalog-button kv-catalog-button--secondary"
                onClick={clearFilters}
              >
                Reset
              </button>
            </div>

            {loading ? (
              <div className="kv-catalog-empty" role="status">
                <LoaderCircle
                  size={32}
                  className="kv-catalog-spin"
                />

                <strong>Loading products...</strong>
              </div>
            ) : error ? (
              <div className="kv-catalog-empty">
                <TriangleAlert size={34} />

                <strong>Unable to load products</strong>

                <p>{error}</p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={refresh}
                >
                  Retry
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="kv-catalog-empty">
                <Package size={38} />

                <strong>
                  {products.length === 0
                    ? "No products registered"
                    : "No matching products"}
                </strong>

                <p>
                  {products.length === 0
                    ? "Add your first product to start managing your business."
                    : "Try changing your search or filter options."}
                </p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={
                    products.length === 0
                      ? openCreate
                      : clearFilters
                  }
                >
                  {products.length === 0
                    ? "Add product"
                    : "Clear filters"}
                </button>
              </div>
            ) : (
              <>
                <div className="kv-catalog-table-wrapper">
                  <table className="kv-catalog-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Purchase price</th>
                        <th>Selling price</th>
                        <th>Profit / unit</th>
                        <th>Margin</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleProducts.map((product) => {
                        const quantity =
                          Number(product.stockQuantity);

                        const outOfStock = quantity <= 0;

                        const lowStock =
                          !outOfStock &&
                          quantity <= Number(product.lowStockThreshold);

                        return (
                          <tr key={product.id}>
                            <td>
                              <div className="kv-catalog-product">
                                <div className="kv-catalog-product-icon">
                                  <Package size={20} />
                                </div>

                                <div className="kv-catalog-grow">
                                  <strong>{product.name}</strong>

                                  <small>
                                    {product.brand || "No brand"}
                                  </small>

                                  {product.barcode && (
                                    <small>{product.barcode}</small>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td>
                              {product.categoryName || "Uncategorized"}
                            </td>

                            <td>
                              {formatCurrency(product.purchasePrice)}
                            </td>

                            <td>
                              <strong>
                                {formatCurrency(product.sellingPrice)}
                              </strong>
                            </td>

                            <td
                              className={
                                Number(product.profitPerUnit) < 0
                                  ? "text-error"
                                  : "text-success"
                              }
                            >
                              {formatCurrency(product.profitPerUnit)}
                            </td>

                            <td>
                              {formatPercentage(product.profitMargin)}
                            </td>

                            <td>
                              <div className="kv-catalog-grow">
                                <strong
                                  className={
                                    outOfStock
                                      ? "text-error"
                                      : lowStock
                                        ? "text-warning"
                                        : "text-success"
                                  }
                                >
                                  {formatQuantity(
                                    product.stockQuantity,
                                    product.unit
                                  )}
                                </strong>

                                <small>
                                  {outOfStock
                                    ? "Out of stock"
                                    : lowStock
                                      ? "Low stock"
                                      : "In stock"}
                                </small>
                              </div>
                            </td>

                            <td>
                              <span
                                className={`kv-catalog-status ${
                                  product.active
                                    ? "kv-catalog-status--active"
                                    : "kv-catalog-status--inactive"
                                }`}
                              >
                                {product.active ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td>
                              <div className="kv-catalog-row-actions">
                                <button
                                  type="button"
                                  className="kv-catalog-icon"
                                  title="Edit product"
                                  aria-label={`Edit ${product.name}`}
                                  disabled={busyId !== null}
                                  onClick={() => openEdit(product)}
                                >
                                  <Pencil size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="kv-catalog-icon"
                                  title="Manage voice aliases"
                                  aria-label={`Manage aliases for ${product.name}`}
                                  disabled={busyId !== null}
                                  onClick={() => setAliasProduct(product)}
                                >
                                  <Languages size={16} />
                                </button>

                                <button
                                  type="button"
                                  className="kv-catalog-icon"
                                  title={
                                    product.active
                                      ? "Deactivate product"
                                      : "Activate product"
                                  }
                                  aria-label={`Change status of ${product.name}`}
                                  disabled={busyId !== null}
                                  onClick={() => toggleStatus(product)}
                                >
                                  <Power size={15} />
                                </button>

                                {product.active && (
                                  <button
                                    type="button"
                                    className="kv-catalog-icon kv-catalog-icon--danger"
                                    title="Remove product"
                                    aria-label={`Remove ${product.name}`}
                                    disabled={busyId !== null}
                                    onClick={() => removeProduct(product)}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="kv-catalog-pagination">
                  <span>
                    Showing {startIndex + 1}–
                    {Math.min(
                      startIndex + pageSize,
                      filteredProducts.length
                    )}{" "}
                    of {filteredProducts.length} products
                  </span>

                  <div className="kv-catalog-actions">
                    <select
                      value={pageSize}
                      onChange={(event) =>
                        changeFilter(
                          setPageSize,
                          Number(event.target.value)
                        )
                      }
                      aria-label="Products per page"
                    >
                      {[10, 20, 50, 100].map((size) => (
                        <option key={size} value={size}>
                          {size} per page
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="kv-catalog-icon"
                      disabled={currentPage <= 1}
                      onClick={() => setPage(currentPage - 1)}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <span>
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      className="kv-catalog-icon"
                      disabled={currentPage >= totalPages}
                      onClick={() => setPage(currentPage + 1)}
                      aria-label="Next page"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        </>
      )}

      {formOpen && shopId && (
        <ProductForm
          key={`${shopId}-${editingProduct?.id || "new"}`}
          product={editingProduct}
          categories={categories}
          onSave={saveProduct}
          onClose={closeForm}
        />
      )}

      {aliasProduct && shopId && (
        <ProductAliases
          key={`${shopId}-${aliasProduct.id}`}
          shopId={shopId}
          product={aliasProduct}
          onClose={() => setAliasProduct(null)}
          onChanged={refresh}
        />
      )}
    </div>
  );
}