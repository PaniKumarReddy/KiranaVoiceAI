import { useEffect, useMemo, useState } from "react";

import {
  History,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  LoaderCircle,
  TriangleAlert,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import {
  getAllMovements,
  getMovementsBetweenDates,
} from "../../services/inventoryService";

import {
  formatApiDate,
  formatDateTime,
  formatQuantity,
  formatCurrency,
  formatEnumLabel,
} from "../../utils/formatters";

import { getErrorMessage } from "../../utils/helpers";

import "../../styles/inventory.css";

const MOVEMENT_FILTERS = [
  "ALL",
  "INITIAL_STOCK",
  "PURCHASE",
  "SALE",
  "ADJUSTMENT",
  "DAMAGED",
  "EXPIRED",
  "CUSTOMER_RETURN",
  "SUPPLIER_RETURN",
];

export default function StockMovementHistory({
  shopId,
  refreshKey = 0,
  productId = null,
}) {
  const [movements, setMovements] = useState([]);

  const [search, setSearch] = useState("");
  const [movementType, setMovementType] = useState("ALL");

  const [allDates, setAllDates] = useState(true);

  const [startDate, setStartDate] = useState(
    formatApiDate()
  );

  const [endDate, setEndDate] = useState(
    formatApiDate()
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [localRefresh, setLocalRefresh] = useState(0);

  const pageSize = 10;

  useEffect(() => {
    let active = true;

    setError("");
    setMovements([]);
    setPage(1);

    if (!shopId) {
      setLoading(false);
      return;
    }

    if (
      !allDates &&
      (
        !startDate ||
        !endDate ||
        startDate > endDate
      )
    ) {
      setError("Select a valid date range.");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);

      try {
        const data = allDates
          ? await getAllMovements(shopId)
          : await getMovementsBetweenDates(
              shopId,
              startDate,
              endDate
            );

        if (active) {
          setMovements(data || []);
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(
              err,
              "Unable to load stock movements."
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
  }, [
    shopId,
    refreshKey,
    localRefresh,
    allDates,
    startDate,
    endDate,
  ]);

  const filteredMovements = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return movements
      .filter((item) => {
        const matchesProduct =
          !productId ||
          String(item.productId) === String(productId);

        const matchesType =
          movementType === "ALL" ||
          item.movementType === movementType;

        const matchesSearch =
          !keyword ||
          [
            item.productName,
            item.reason,
            item.transactionId,
            item.movementType,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        return (
          matchesProduct &&
          matchesType &&
          matchesSearch
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt) -
          new Date(a.createdAt)
      );
  }, [
    movements,
    search,
    movementType,
    productId,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMovements.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;

  return (
    <section className="kv-inv-panel">
      <div className="kv-inv-panel-header">
        <div>
          <h2>Stock movement history</h2>

          <p>
            Track every addition and deduction in your
            inventory.
          </p>
        </div>

        <button
          type="button"
          className="kv-inv-icon-button"
          disabled={loading}
          aria-label="Refresh stock movements"
          onClick={() =>
            setLocalRefresh((value) => value + 1)
          }
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="kv-inv-toolbar">
        <div className="kv-inv-search">
          <Search size={18} />

          <input
            value={search}
            aria-label="Search stock movements"
            placeholder="Search product or reason..."
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={movementType}
          aria-label="Movement type filter"
          onChange={(event) => {
            setMovementType(event.target.value);
            setPage(1);
          }}
        >
          {MOVEMENT_FILTERS.map((type) => (
            <option key={type} value={type}>
              {type === "ALL"
                ? "All movement types"
                : formatEnumLabel(type)}
            </option>
          ))}
        </select>

        <label className="kv-inv-field">
          From

          <input
            type="date"
            value={startDate}
            max={formatApiDate()}
            disabled={allDates}
            onChange={(event) =>
              setStartDate(event.target.value)
            }
          />
        </label>

        <label className="kv-inv-field">
          To

          <input
            type="date"
            value={endDate}
            min={startDate}
            max={formatApiDate()}
            disabled={allDates}
            onChange={(event) =>
              setEndDate(event.target.value)
            }
          />
        </label>

        <label className="kv-inv-check">
          <input
            type="checkbox"
            checked={allDates}
            onChange={(event) =>
              setAllDates(event.target.checked)
            }
          />

          All dates
        </label>
      </div>

      {loading ? (
        <div className="kv-inv-empty">
          <LoaderCircle
            size={35}
            className="kv-inv-spin"
          />

          <h3>Loading stock movements...</h3>
        </div>
      ) : error ? (
        <div className="kv-inv-empty">
          <TriangleAlert size={35} />

          <h3>Unable to load stock history</h3>
          <p>{error}</p>

          <button
            className="kv-inv-button"
            onClick={() =>
              setLocalRefresh((value) => value + 1)
            }
          >
            Retry
          </button>
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="kv-inv-empty">
          <History size={42} />

          <h3>No stock movements found</h3>

          <p>
            Stock purchases, sales and adjustments will
            appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="kv-inv-table-wrapper">
            <table className="kv-inv-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Movement</th>
                  <th>Quantity change</th>
                  <th>Previous stock</th>
                  <th>Updated stock</th>
                  <th>Purchase price</th>
                  <th>Reason</th>
                  <th>Source</th>
                  <th>Date and time</th>
                </tr>
              </thead>

              <tbody>
                {filteredMovements
                  .slice(offset, offset + pageSize)
                  .map((item) => {
                    const change =
                      Number(item.updatedStock || 0) -
                      Number(item.previousStock || 0);

                    const increased = change > 0;
                    const decreased = change < 0;

                    const Icon = increased
                      ? ArrowUpRight
                      : decreased
                        ? ArrowDownRight
                        : ArrowLeftRight;

                    return (
                      <tr key={item.id}>
                        <td>
                          <strong>
                            {item.productName}
                          </strong>
                        </td>

                        <td>
                          <span className="kv-inv-badge">
                            {formatEnumLabel(
                              item.movementType
                            )}
                          </span>
                        </td>

                        <td>
                          <div
                            className={`kv-inv-movement ${
                              increased
                                ? "kv-inv-positive"
                                : decreased
                                  ? "kv-inv-negative"
                                  : ""
                            }`}
                          >
                            <Icon size={17} />

                            <strong>
                              {increased ? "+" : ""}
                              {formatQuantity(
                                change,
                                item.unit
                              )}
                            </strong>
                          </div>
                        </td>

                        <td>
                          {formatQuantity(
                            item.previousStock,
                            item.unit
                          )}
                        </td>

                        <td>
                          <strong>
                            {formatQuantity(
                              item.updatedStock,
                              item.unit
                            )}
                          </strong>
                        </td>

                        <td>
                          {item.purchasePrice != null
                            ? formatCurrency(
                                item.purchasePrice
                              )
                            : "—"}
                        </td>

                        <td>
                          {item.reason || "—"}
                        </td>

                        <td>
                          {item.voiceGenerated
                            ? "Voice"
                            : item.movementType === "SALE"
                              ? "Billing"
                              : "Manual / System"}
                        </td>

                        <td>
                          {formatDateTime(item.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          <div className="kv-inv-pagination">
            <span>
              {filteredMovements.length} stock movements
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
                disabled={currentPage >= totalPages}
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
  );
}