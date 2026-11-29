import { useMemo, useId } from "react";

import { ChartNoAxesCombined } from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

function shortDate(value) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function safeNumber(value) {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function formatAxis(value) {
  const absolute = Math.abs(value);

  if (absolute >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }

  if (absolute >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (absolute >= 1000) {
    return `₹${(value / 1000).toFixed(1)}k`;
  }

  return `₹${Math.round(value)}`;
}

export default function ReportTrendChart({
  report,
}) {
  const chartId = useId().replace(/:/g, "");

  const salesGradientId = `${chartId}-sales`;
  const profitGradientId = `${chartId}-profit`;

  const data = useMemo(() => {
    const sales = report?.dailySales || {};
    const profit = report?.dailyProfit || {};

    const dates = [
      ...new Set([
        ...Object.keys(sales),
        ...Object.keys(profit),
      ]),
    ].sort();

    return dates.map((date) => ({
      date,
      sales: safeNumber(sales[date]),
      profit: safeNumber(profit[date]),
    }));
  }, [report]);

  const width = 900;
  const height = 340;

  const left = 85;
  const right = 30;
  const top = 30;
  const bottom = 55;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const values = data.flatMap((item) => [
    item.sales,
    item.profit,
  ]);

  const maxValue = Math.max(100, ...values);
  const minValue = Math.min(0, ...values);

  const range = maxValue - minValue;

  const getY = (value) =>
    top +
    ((maxValue - value) / range) *
      plotHeight;

  const getX = (index) => {
    if (data.length <= 1) {
      return left + plotWidth / 2;
    }

    return (
      left +
      (index / (data.length - 1)) *
        plotWidth
    );
  };

  const zeroY = getY(0);

  const ticks = Array.from(
    { length: 5 },
    (_, index) =>
      minValue + (range * index) / 4
  );

  const createLinePath = (key) =>
    data
      .map((item, index) => {
        const x = getX(index);
        const y = getY(item[key]);

        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

  const createAreaPath = (key) => {
    if (data.length < 2) return "";

    const firstX = getX(0);
    const lastX = getX(data.length - 1);

    return `
      ${createLinePath(key)}
      L ${lastX} ${zeroY}
      L ${firstX} ${zeroY}
      Z
    `;
  };

  const labelInterval = Math.max(
    1,
    Math.ceil(data.length / 7)
  );

  const showPoints = data.length <= 31;

  const hasActivity = data.some(
    (item) =>
      item.sales !== 0 ||
      item.profit !== 0
  );

  return (
    <section
      className="kv-report-panel"
      style={{
        minWidth: 0,
        maxWidth: "100%",
      }}
    >
      <div className="kv-report-panel-heading">
        <div>
          <h2>Sales &amp; profit trends</h2>

          <p>
            Daily sales revenue and net operating
            profit.
          </p>
        </div>

        <ChartNoAxesCombined size={23} />
      </div>

      {data.length === 0 ? (
        <div className="kv-report-empty">
          <ChartNoAxesCombined size={40} />

          <h3>No trend data available</h3>

          <p>
            Record transactions to view your
            financial trends.
          </p>
        </div>
      ) : (
        <>
          {!hasActivity && (
            <p
              style={{
                color: "#62695F",
                fontSize: "13px",
                textAlign: "center",
                padding: "12px",
              }}
            >
              No sales or profit activity recorded
              during this period.
            </p>
          )}

          <div
            className="kv-report-trend-chart"
            style={{
              display: "block",
              position: "relative",
              width: "100%",
              minWidth: 0,
              maxWidth: "100%",
              height: "auto",
              marginTop: "16px",
            }}
          >
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label="Daily sales revenue and net profit trends"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                maxWidth: "100%",
                overflow: "visible",
              }}
            >
              <defs>
                <linearGradient
                  id={salesGradientId}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor="#30372F"
                    stopOpacity={0.22}
                  />

                  <stop
                    offset="100%"
                    stopColor="#30372F"
                    stopOpacity={0.02}
                  />
                </linearGradient>

                <linearGradient
                  id={profitGradientId}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor="#91AD55"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor="#91AD55"
                    stopOpacity={0.03}
                  />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines */}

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

              {/* Sales area */}

              {data.length > 1 && (
                <path
                  d={createAreaPath("sales")}
                  fill={`url(#${salesGradientId})`}
                />
              )}

              {/* Profit area */}

              {data.length > 1 && (
                <path
                  d={createAreaPath("profit")}
                  fill={`url(#${profitGradientId})`}
                />
              )}

              {/* Zero reference line */}

              <line
                x1={left}
                x2={width - right}
                y1={zeroY}
                y2={zeroY}
                stroke="#62695F"
                strokeWidth="1"
              />

              {/* Sales trend line */}

              {data.length > 1 && (
                <path
                  d={createLinePath("sales")}
                  fill="none"
                  stroke="#30372F"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Net profit trend line */}

              {data.length > 1 && (
                <path
                  d={createLinePath("profit")}
                  fill="none"
                  stroke="#91AD55"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Chart data points */}

              {data.map((item, index) => {
                const x = getX(index);

                const isLabelVisible =
                  index % labelInterval === 0 ||
                  index === data.length - 1;

                return (
                  <g key={item.date}>
                    <circle
                      cx={x}
                      cy={getY(item.sales)}
                      r={showPoints ? 5 : 2}
                      fill="#30372F"
                      stroke="#FFFFFF"
                      strokeWidth={showPoints ? 1.5 : 0}
                    >
                      <title>
                        {`${formatDate(item.date)} — Sales: ${formatCurrency(
                          item.sales
                        )}`}
                      </title>
                    </circle>

                    <circle
                      cx={x}
                      cy={getY(item.profit)}
                      r={showPoints ? 5 : 2}
                      fill="#91AD55"
                      stroke="#FFFFFF"
                      strokeWidth={showPoints ? 1.5 : 0}
                    >
                      <title>
                        {`${formatDate(item.date)} — Net profit: ${formatCurrency(
                          item.profit
                        )}`}
                      </title>
                    </circle>

                    {data.length === 1 && (
                      <>
                        <text
                          x={x + 12}
                          y={getY(item.sales) - 8}
                          fontSize="13"
                          fontWeight="600"
                          fill="#30372F"
                        >
                          {formatCurrency(item.sales)}
                        </text>

                        <text
                          x={x + 12}
                          y={
                            getY(item.profit) +
                            (Math.abs(
                              getY(item.sales) -
                              getY(item.profit)
                            ) < 24
                              ? 20
                              : -8)
                          }
                          fontSize="13"
                          fontWeight="600"
                          fill="#52732F"
                        >
                          {formatCurrency(item.profit)}
                        </text>
                      </>
                    )}

                    {isLabelVisible && (
                      <text
                        x={x}
                        y={height - 22}
                        textAnchor="middle"
                        fontSize="12"
                        fill="#62695F"
                      >
                        {shortDate(item.date)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Chart legend */}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "24px",
              padding: "12px 0",
              fontSize: "13px",
              color: "#30372F",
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
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "#30372F",
                }}
              />

              Sales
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
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "#91AD55",
                }}
              />

              Net profit
            </span>
          </div>
        </>
      )}
    </section>
  );
}