import { useState, useEffect, useCallback } from "react";

import {
  X,
  Languages,
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
  Check,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getProductAliases,
  addAlias,
  updateAlias,
  deleteAlias,
} from "../../services/productAliasService";

import {
  SUPPORTED_LANGUAGES,
  getLanguageName,
} from "../../constants/languages";

import {
  getErrorMessage,
} from "../../utils/helpers";

export default function ProductAliases({
  shopId,
  product,
  onClose,
  onChanged,
}) {
  const [aliases, setAliases] = useState([]);
  const [aliasName, setAliasName] = useState("");
  const [language, setLanguage] = useState("ENGLISH");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadAliases = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getProductAliases(
        shopId,
        product.id
      );

      setAliases(response || []);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to load product aliases."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [shopId, product.id]);

  useEffect(() => {
    loadAliases();
  }, [loadAliases]);

  const resetForm = () => {
    setAliasName("");
    setLanguage("ENGLISH");
    setEditingId(null);
  };

  const submit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!aliasName.trim()) {
      setError("Enter an alternative product name.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        productId: product.id,
        aliasName: aliasName.trim(),
        language,
      };

      if (editingId) {
        await updateAlias(
          shopId,
          editingId,
          payload
        );

        toast.success("Product alias updated.");
      } else {
        await addAlias(shopId, payload);

        toast.success("Product alias added.");
      }

      resetForm();

      await loadAliases();

      onChanged?.();
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to save product alias."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const edit = (alias) => {
    setEditingId(alias.id);
    setAliasName(alias.aliasName);
    setLanguage(alias.language);
    setError("");
  };

  const remove = async (alias) => {
    if (saving) return;

    const confirmed = window.confirm(
      `Delete the alias "${alias.aliasName}"?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      await deleteAlias(shopId, alias.id);

      if (editingId === alias.id) {
        resetForm();
      }

      toast.success("Product alias deleted.");

      await loadAliases();

      onChanged?.();
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to delete alias."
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
        aria-labelledby="alias-title"
      >
        <div className="kv-catalog-modal__header">
          <div>
            <h2 id="alias-title">Product voice aliases</h2>

            <p>{product.name}</p>
          </div>

          <button
            type="button"
            className="kv-catalog-icon"
            disabled={saving}
            onClick={onClose}
            aria-label="Close aliases"
          >
            <X size={21} />
          </button>
        </div>

        <div className="kv-catalog-modal__body">
          <div className="kv-catalog-info">
            <Languages size={24} />

            <p>
              Add regional or alternative product names
              to help the voice assistant recognize
              this product.
            </p>
          </div>

          {error && (
            <div className="kv-catalog-error" role="alert">
              {error}
            </div>
          )}

          <form
            className="kv-catalog-alias-form"
            onSubmit={submit}
          >
            <label className="kv-catalog-field">
              Language

              <select
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value)
                }
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label} — {item.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <label className="kv-catalog-field">
              Alternative product name *

              <input
                value={aliasName}
                onChange={(event) =>
                  setAliasName(event.target.value)
                }
                placeholder="e.g. బియ్యం, चावल"
                maxLength={150}
                required
              />
            </label>

            <div className="kv-catalog-actions">
              <button
                type="submit"
                className="kv-catalog-button"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle
                    size={16}
                    className="kv-catalog-spin"
                  />
                ) : editingId ? (
                  <Check size={16} />
                ) : (
                  <Plus size={16} />
                )}

                {editingId ? "Update alias" : "Add alias"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="kv-catalog-button kv-catalog-button--secondary"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <h3 className="kv-catalog-form-heading">
            Registered aliases ({aliases.length})
          </h3>

          {loading ? (
            <div className="kv-catalog-empty">
              <LoaderCircle
                size={26}
                className="kv-catalog-spin"
              />

              Loading aliases...
            </div>
          ) : aliases.length === 0 ? (
            <div className="kv-catalog-empty">
              <Languages size={30} />

              <strong>No aliases registered</strong>

              <p>Add names used by your local customers.</p>
            </div>
          ) : (
            <div className="kv-catalog-alias-list">
              {aliases.map((alias) => (
                <div
                  className="kv-catalog-alias-row"
                  key={alias.id}
                >
                  <div className="kv-catalog-product-icon">
                    <Languages size={19} />
                  </div>

                  <div className="kv-catalog-grow">
                    <strong>{alias.aliasName}</strong>

                    <small>
                      {getLanguageName(alias.language)}
                    </small>
                  </div>

                  <button
                    type="button"
                    className="kv-catalog-icon"
                    disabled={saving}
                    onClick={() => edit(alias)}
                    aria-label={`Edit ${alias.aliasName}`}
                    title="Edit alias"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    className="kv-catalog-icon kv-catalog-icon--danger"
                    disabled={saving}
                    onClick={() => remove(alias)}
                    aria-label={`Delete ${alias.aliasName}`}
                    title="Delete alias"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="kv-catalog-modal__footer">
          <button
            type="button"
            className="kv-catalog-button kv-catalog-button--secondary"
            disabled={saving}
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </section>
    </div>
  );
}