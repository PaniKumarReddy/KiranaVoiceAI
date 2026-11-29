import {
  useState,
  useEffect,
  useMemo,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Tags,
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  Power,
  X,
  Save,
  RefreshCw,
  CircleCheck,
  CircleOff,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/dashboard/StatCard";

import useShop from "../../hooks/useShop";

import {
  getAllCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../../services/categoryService";

import {
  getAllProducts,
} from "../../services/productService";

import {
  getErrorMessage,
} from "../../utils/helpers";

import { ROUTES } from "../../constants/routes";

import "../../styles/catalog.css";

function CategoryForm({
  category,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState({
    name: category?.name || "",
    description: category?.description || "",
    active: category?.active ?? true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const change = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        name: form.name.trim(),
        description: form.description.trim() || null,
        active: form.active,
      });
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to save category."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kv-catalog-overlay">
      <section
        className="kv-catalog-modal kv-catalog-modal--small"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-form-title"
      >
        <div className="kv-catalog-modal__header">
          <div>
            <h2 id="category-form-title">
              {category ? "Edit category" : "Add category"}
            </h2>

            <p>Organize products into meaningful groups.</p>
          </div>

          <button
            type="button"
            className="kv-catalog-icon"
            onClick={onClose}
            disabled={saving}
            aria-label="Close category form"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="kv-catalog-modal__body">
            {error && (
              <div className="kv-catalog-error" role="alert">
                {error}
              </div>
            )}

            <label className="kv-catalog-field">
              Category name *

              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="e.g. Groceries"
                maxLength={100}
                required
                autoFocus
              />
            </label>

            <label className="kv-catalog-field">
              Description

              <textarea
                name="description"
                value={form.description}
                onChange={change}
                placeholder="Describe this category"
                maxLength={255}
                rows={4}
              />
            </label>

            <label className="kv-catalog-checkbox">
              <input
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={change}
              />

              Active category
            </label>
          </div>

          <div className="kv-catalog-modal__footer">
            <button
              type="button"
              className="kv-catalog-button kv-catalog-button--secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="kv-catalog-button"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle
                  size={17}
                  className="kv-catalog-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : category
                  ? "Update category"
                  : "Save category"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function Categories() {
  const navigate = useNavigate();

  const { shopId } = useShop();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [busyId, setBusyId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState(null);

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  useEffect(() => {
    if (!shopId) {
      setLoading(false);
      setCategories([]);
      setProducts([]);
      return;
    }

    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      setCategories([]);
      setProducts([]);

      try {
        const [categoryData, productData] =
          await Promise.all([
            getAllCategories(shopId),
            getAllProducts(shopId),
          ]);

        if (!active) return;

        setCategories(categoryData || []);
        setProducts(productData || []);
      } catch (requestError) {
        if (!active) return;

        setError(
          getErrorMessage(
            requestError,
            "Unable to load categories."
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

  const productCounts = useMemo(() => {
    return products.reduce((counts, product) => {
      if (product.categoryId) {
        counts[product.categoryId] =
          (counts[product.categoryId] || 0) + 1;
      }

      return counts;
    }, {});
  }, [products]);

  const activeCount = categories.filter(
    (category) => category.active
  ).length;

  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories
      .filter((category) => {
        const matchesSearch =
          !keyword ||
          category.name.toLowerCase().includes(keyword) ||
          (category.description || "")
            .toLowerCase()
            .includes(keyword);

        const matchesStatus =
          status === "ALL" ||
          (status === "ACTIVE" && category.active) ||
          (status === "INACTIVE" && !category.active);

        return matchesSearch && matchesStatus;
      })
      .sort((first, second) =>
        first.name.localeCompare(second.name)
      );
  }, [categories, search, status]);

  const openCreate = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingCategory(null);
  };

  const saveCategory = async (payload) => {
    if (!shopId) {
      throw new Error("Select a shop first.");
    }

    if (editingCategory) {
      await updateCategory(
        shopId,
        editingCategory.id,
        payload
      );

      toast.success("Category updated successfully.");
    } else {
      await createCategory(shopId, payload);

      toast.success("Category added successfully.");
    }

    closeForm();
    refresh();
  };

  const toggleStatus = async (category) => {
    if (busyId !== null) return;

    const active = !category.active;

    if (
      !window.confirm(
        `${active ? "Activate" : "Deactivate"} "${category.name}"?`
      )
    ) {
      return;
    }

    setBusyId(category.id);

    try {
      await updateCategoryStatus(
        shopId,
        category.id,
        active
      );

      toast.success(
        active
          ? "Category activated."
          : "Category deactivated."
      );

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to change category status."
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const removeCategory = async (category) => {
    if (busyId !== null) return;

    const count = productCounts[category.id] || 0;

    const confirmed = window.confirm(
      `Remove "${category.name}" from active categories? ${count} registered product(s) reference this category.`
    );

    if (!confirmed) return;

    setBusyId(category.id);

    try {
      await deleteCategory(shopId, category.id);

      toast.success("Category removed from active catalogue.");

      refresh();
    } catch (requestError) {
      toast.error(
        getErrorMessage(
          requestError,
          "Unable to remove category."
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
        title="Categories"
        description="Organize your products for easier billing and inventory management."
        actions={
          <div className="kv-catalog-actions">
            <button
              type="button"
              className="kv-catalog-button kv-catalog-button--secondary"
              onClick={() => navigate(ROUTES.PRODUCTS)}
            >
              <ArrowLeft size={17} />

              Products
            </button>

            <button
              type="button"
              className="kv-catalog-button"
              onClick={openCreate}
              disabled={!shopId || loading}
            >
              <Plus size={18} />

              Add category
            </button>
          </div>
        }
      />

      {!shopId ? (
        <div className="kv-catalog-panel kv-catalog-empty">
          <Tags size={34} />
          <strong>No shop selected</strong>
          <p>Select a shop to manage categories.</p>
        </div>
      ) : (
        <>
          <div className="kv-catalog-stats kv-catalog-stats--three">
            <StatCard
              title="Total categories"
              value={loading ? "—" : categories.length}
              icon={Tags}
              variant="primary"
              description="All registered categories"
              onClick={() => {
                setStatus("ALL");
                setSearch("");
              }}
            />

            <StatCard
              title="Active categories"
              value={loading ? "—" : activeCount}
              icon={CircleCheck}
              description="Available for product registration"
              onClick={() => {
                setStatus("ACTIVE");
                setSearch("");
              }}
            />

            <StatCard
              title="Inactive categories"
              value={
                loading
                  ? "—"
                  : categories.length - activeCount
              }
              icon={CircleOff}
              description="Currently disabled categories"
              onClick={() => {
                setStatus("INACTIVE");
                setSearch("");
              }}
            />
          </div>

          <section className="kv-catalog-panel">
            <div className="kv-catalog-panel__header">
              <div>
                <h2>Product categories</h2>

                <p>
                  {filteredCategories.length} categories found
                </p>
              </div>

              <button
                type="button"
                className="kv-catalog-icon"
                onClick={refresh}
                disabled={loading}
                title="Refresh categories"
                aria-label="Refresh categories"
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
                    setSearch(event.target.value)
                  }
                  placeholder="Search categories..."
                  aria-label="Search categories"
                />
              </div>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
                aria-label="Filter category status"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            {loading ? (
              <div className="kv-catalog-empty">
                <LoaderCircle
                  size={30}
                  className="kv-catalog-spin"
                />

                <strong>Loading categories...</strong>
              </div>
            ) : error ? (
              <div className="kv-catalog-empty">
                <strong>Unable to load categories</strong>

                <p>{error}</p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={refresh}
                >
                  Retry
                </button>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="kv-catalog-empty">
                <Tags size={38} />

                <strong>
                  {categories.length === 0
                    ? "No categories registered"
                    : "No matching categories"}
                </strong>

                <p>
                  {categories.length === 0
                    ? "Create your first category to organize products."
                    : "Try another search or status filter."}
                </p>

                <button
                  type="button"
                  className="kv-catalog-button"
                  onClick={
                    categories.length === 0
                      ? openCreate
                      : () => {
                          setSearch("");
                          setStatus("ALL");
                        }
                  }
                >
                  {categories.length === 0
                    ? "Add category"
                    : "Clear filters"}
                </button>
              </div>
            ) : (
              <div className="kv-category-grid">
                {filteredCategories.map((category) => (
                  <article
                    className="kv-category-card"
                    key={category.id}
                  >
                    <div className="kv-category-card__top">
                      <div className="kv-category-card__icon">
                        <Tags size={24} />
                      </div>

                      <span
                        className={`kv-catalog-status ${
                          category.active
                            ? "kv-catalog-status--active"
                            : "kv-catalog-status--inactive"
                        }`}
                      >
                        {category.active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <h3>{category.name}</h3>

                    <p>
                      {category.description ||
                        "No description provided."}
                    </p>

                    <div className="kv-category-card__footer">
                      <span>
                        <Package size={15} />

                        {productCounts[category.id] || 0} products
                      </span>

                      <div className="kv-catalog-row-actions">
                        <button
                          type="button"
                          className="kv-catalog-icon"
                          title="Edit category"
                          aria-label={`Edit ${category.name}`}
                          disabled={busyId !== null}
                          onClick={() => {
                            setEditingCategory(category);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          className="kv-catalog-icon"
                          title="Change category status"
                          aria-label={`Change status of ${category.name}`}
                          disabled={busyId !== null}
                          onClick={() => toggleStatus(category)}
                        >
                          <Power size={15} />
                        </button>

                        {category.active && (
                          <button
                            type="button"
                            className="kv-catalog-icon kv-catalog-icon--danger"
                            title="Remove category"
                            aria-label={`Remove ${category.name}`}
                            disabled={busyId !== null}
                            onClick={() => removeCategory(category)}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {formOpen && shopId && (
        <CategoryForm
          key={`${shopId}-${editingCategory?.id || "new"}`}
          category={editingCategory}
          onSave={saveCategory}
          onClose={closeForm}
        />
      )}
    </div>
  );
}