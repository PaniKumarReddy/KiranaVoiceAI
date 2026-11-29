import { ChartNoAxesCombined } from "lucide-react";
import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

export default function SalesChart({
  data = [],
  loading = false,
  error = "",
  onRetry,
}) {
  const rows = Array.isArray(data)
    ? data.map((item) => ({
        date: item.date,
        sales: Number(item.sales) || 0,
        profit: Number(item.profit) || 0,
      }))
    : [];

  const hasActivity = rows.some(
    (item) => item.sales !== 0 || item.profit !== 0
  );

  const width = 720;
  const height = 300;

  const left = 80;
  const right = 20;
  const top = 25;
  const bottom = 50;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const values = rows.flatMap((item) => [
    item.sales,
    item.profit,
  ]);

  const maxValue = Math.max(100, ...values);
  const minValue = Math.min(0, ...values);
  const range = maxValue - minValue;

  const getY = (value) =>
    top + ((maxValue - value) / range) * plotHeight;

  const zeroY = getY(0);

  const groupWidth =
    plotWidth / Math.max(rows.length, 1);

  const barWidth = Math.min(28, groupWidth * 0.3);

  const ticks = Array.from(
    { length: 5 },
    (_, index) => minValue + (range * index) / 4
  );

  const formatAxis = (value) => {
    if (Math.abs(value) >= 1000) {
      return `₹${(value / 1000).toFixed(1)}k`;
    }

    return `₹${Math.round(value)}`;
  };

  return (
    <section className="kv-dashboard-panel kv-sales-chart">
      <div className="kv-dashboard-panel__header">
        <div>
          <h2>Sales &amp; profit</h2>
          <p>Business performance over seven days.</p>
        </div>

        <span className="kv-dashboard-period">
          7 days
        </span>
      </div>

      {loading ? (
        <div className="kv-skeleton-panel" />
      ) : error ? (
        <div className="kv-dashboard-empty">
          <ChartNoAxesCombined size={32} />

          <strong>Unable to load chart</strong>

          <p>{error}</p>

          <button
            type="button"
            className="kv-dashboard-text-button"
            onClick={onRetry}
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {!hasActivity && (
            <p className="kv-chart-empty-note">
              No sales or expenses recorded during
              this period.
            </p>
          )}

          <div
            style={{
              display: "block",
              width: "100%",
              minWidth: 0,
              marginTop: "20px",
            }}
          >
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Seven-day sales and net profit chart"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                maxWidth: "100%",
              }}
            >
              {ticks.map((tick, index) => (
                <g key={index}>
                  <line
                    x1={left}
                    x2={width - right}
                    y1={getY(tick)}
                    y2={getY(tick)}
                    stroke="#DFE3D9"
                    strokeDasharray="4 4"
                  />

                  <text
                    x={left - 12}
                    y={getY(tick) + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#62695F"
                  >
                    {formatAxis(tick)}
                  </text>
                </g>
              ))}

              <line
                x1={left}
                x2={width - right}
                y1={zeroY}
                y2={zeroY}
                stroke="#A4AEA0"
              />

              {rows.map((item, index) => {
                const center =
                  left + groupWidth * (index + 0.5);

                return (
                  <g key={`${item.date}-${index}`}>
                    <rect
                      x={center - barWidth - 3}
                      y={Math.min(
                        zeroY,
                        getY(item.sales)
                      )}
                      width={barWidth}
                      height={Math.abs(
                        zeroY - getY(item.sales)
                      )}
                      rx="4"
                      fill="#91AD55"
                    >
                      <title>
                        {`Sales: ${formatCurrency(
                          item.sales
                        )}`}
                      </title>
                    </rect>

                    <rect
                      x={center + 3}
                      y={Math.min(
                        zeroY,
                        getY(item.profit)
                      )}
                      width={barWidth}
                      height={Math.abs(
                        zeroY - getY(item.profit)
                      )}
                      rx="4"
                      fill="#30372F"
                    >
                      <title>
                        {`Net profit: ${formatCurrency(
                          item.profit
                        )}`}
                      </title>
                    </rect>

                    <text
                      x={center}
                      y={height - 20}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#62695F"
                    >
                      {formatDate(item.date, "dd MMM")}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "24px",
                padding: "12px 0",
                fontSize: "13px",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span
                  style={{
                    width: "11px",
                    height: "11px",
                    borderRadius: "50%",
                    background: "#91AD55",
                  }}
                />
                Total sales
              </span>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span
                  style={{
                    width: "11px",
                    height: "11px",
                    borderRadius: "50%",
                    background: "#30372F",
                  }}
                />
                Net profit
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}