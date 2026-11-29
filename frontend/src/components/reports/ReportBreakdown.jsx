import { useMemo } from "react";

import { ChartPie } from "lucide-react";

import {
  formatCurrency,
  formatEnumLabel,
} from "../../utils/formatters";

const COLORS = [
  "#30372F",
  "#91AD55",
  "#D4ED9A",
  "#AEB8A7",
  "#D9C9A4",
  "#739486",
  "#B8A5C9",
  "#C28A37",
  "#7796B3",
  "#D8DFCC",
];

export default function ReportBreakdown({
  title,
  description,
  summary = {},
  labels = {},
}) {
  const data = useMemo(
    () =>
      Object.entries(summary || {})
        .map(([key, value]) => ({
          key,
          name:
            labels[key] ||
            formatEnumLabel(key),
          value: Number(value || 0),
        }))
        .filter(
          (item) =>
            Number.isFinite(item.value) &&
            item.value > 0
        )
        .sort((a, b) => b.value - a.value),
    [summary, labels]
  );

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const radius = 85;
  const circumference = 2 * Math.PI * radius;

  let accumulatedLength = 0;

  const segments = data.map((item, index) => {
    const percentage =
      total > 0
        ? (item.value / total) * 100
        : 0;

    const length =
      (percentage / 100) * circumference;

    const segment = {
      ...item,
      percentage,
      length,
      offset: accumulatedLength,
      color: COLORS[index % COLORS.length],
    };

    accumulatedLength += length;

    return segment;
  });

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
          <h2>{title}</h2>

          <p>{description}</p>
        </div>

        <ChartPie size={22} />
      </div>

      {data.length === 0 ? (
        <div className="kv-report-empty">
          <ChartPie size={38} />

          <h3>No records available</h3>

          <p>
            There are no matching records
            for this period.
          </p>
        </div>
      ) : (
        <>
          {/* Responsive native SVG donut */}

          <div
            className="kv-report-donut"
            style={{
              position: "relative",
              display: "block",
              width: "100%",
              minWidth: 0,
              maxWidth: "260px",
              height: "auto",
              margin: "20px auto",
            }}
          >
            <svg
              viewBox="0 0 240 240"
              role="img"
              aria-label={`${title} breakdown`}
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                maxWidth: "100%",
              }}
            >
              {/* Background circle */}

              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="#E8ECDD"
                strokeWidth="30"
              />

              {/* Category segments */}

              {segments.map((item) => {
                const gap =
                  segments.length > 1
                    ? Math.min(
                        3,
                        item.length * 0.2
                      )
                    : 0;

                const visibleLength = Math.max(
                  0,
                  item.length - gap
                );

                return (
                  <circle
                    key={item.key}
                    cx="120"
                    cy="120"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="30"
                    strokeDasharray={
                      `${visibleLength} ${
                        circumference -
                        visibleLength
                      }`
                    }
                    strokeDashoffset={
                      -item.offset
                    }
                    transform="rotate(-90 120 120)"
                  >
                    <title>
                      {`${item.name}: ${formatCurrency(
                        item.value
                      )} (${item.percentage.toFixed(
                        1
                      )}%)`}
                    </title>
                  </circle>
                );
              })}
            </svg>

            {/* Donut centre */}

            <div
              className="kv-report-donut-center"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "55%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: "7px",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  color: "#62695F",
                }}
              >
                Total
              </span>

              <strong
                style={{
                  fontSize: "clamp(16px, 2vw, 25px)",
                  color: "#1C211D",
                  fontWeight: 600,
                  overflowWrap: "anywhere",
                }}
              >
                {formatCurrency(total)}
              </strong>
            </div>
          </div>

          {/* Category breakdown list */}

          <div className="kv-report-breakdown-list">
            {segments.map((item) => (
              <div
                key={item.key}
                className="kv-report-breakdown-item"
              >
                <div className="kv-report-breakdown-row">
                  <span
                    className="kv-report-color-dot"
                    style={{
                      background: item.color,
                    }}
                  />

                  <span className="kv-report-breakdown-name">
                    {item.name}
                  </span>

                  <strong>
                    {formatCurrency(item.value)}
                  </strong>

                  <small>
                    {item.percentage.toFixed(1)}%
                  </small>
                </div>

                {/* Percentage progress bar */}

                <div
                  className="kv-report-progress"
                  role="progressbar"
                  aria-label={item.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Number(
                    item.percentage.toFixed(1)
                  )}
                >
                  <div
                    style={{
                      width: `${item.percentage}%`,
                      background: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}