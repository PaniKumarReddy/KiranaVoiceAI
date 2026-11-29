import { useMemo } from "react";
import { ChartPie } from "lucide-react";

import {
  formatCurrency,
  formatEnumLabel,
} from "../../utils/formatters";

import {
  EXPENSE_CATEGORY_LABELS,
} from "../../constants/enums";

import "../../styles/expenses.css";

const COLORS = [
  "#30372F",
  "#91AD55",
  "#D4ED9A",
  "#B6BBAE",
  "#D9C9A4",
  "#739486",
  "#B8A5C9",
  "#C28A37",
  "#7796B3",
  "#D8DFCC",
];

export default function ExpenseCategoryChart({
  expenses = [],
  loading = false,
  periodLabel = "Selected period",
}) {
  const chartData = useMemo(() => {
    const summary = {};

    expenses.forEach((expense) => {
      const category = expense.category || "OTHER";
      const amount = Number(expense.amount || 0);

      if (!Number.isFinite(amount)) return;

      summary[category] =
        (summary[category] || 0) + amount;
    });

    return Object.entries(summary)
      .map(([category, value]) => ({
        category,
        name:
          EXPENSE_CATEGORY_LABELS[category] ||
          formatEnumLabel(category),
        value,
      }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const radius = 88;
  const circumference = 2 * Math.PI * radius;

  let accumulatedLength = 0;

  const segments = chartData.map((item, index) => {
    const length =
      total > 0
        ? (item.value / total) * circumference
        : 0;

    const segment = {
      ...item,
      color: COLORS[index % COLORS.length],
      length,
      offset: accumulatedLength,
    };

    accumulatedLength += length;

    return segment;
  });

  return (
    <section className="kv-exp-panel">
      <div className="kv-exp-panel-header">
        <div>
          <h2>Expenses by category</h2>
          <p>{periodLabel}</p>
        </div>

        <ChartPie size={22} />
      </div>

      {loading ? (
        <div className="kv-exp-empty">
          Loading expense summary...
        </div>
      ) : chartData.length === 0 ? (
        <div className="kv-exp-empty">
          <ChartPie size={40} />

          <h3>No expense data</h3>

          <p>
            Expense categories will appear here
            after you record expenses.
          </p>
        </div>
      ) : (
        <div className="kv-exp-chart-layout">
          <div
            style={{
              position: "relative",
              width: "100%",
              minWidth: 0,
              maxWidth: "280px",
              margin: "0 auto",
            }}
          >
            <svg
              viewBox="0 0 260 260"
              role="img"
              aria-label="Expense category breakdown"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
              }}
            >
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#E8ECDD"
                strokeWidth="30"
              />

              {segments.map((item) => {
                const gap =
                  segments.length > 1
                    ? Math.min(3, item.length * 0.2)
                    : 0;

                const visibleLength =
                  Math.max(0, item.length - gap);

                return (
                  <circle
                    key={item.category}
                    cx="130"
                    cy="130"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="30"
                    strokeDasharray={
                      `${visibleLength} ${
                        circumference - visibleLength
                      }`
                    }
                    strokeDashoffset={-item.offset}
                    transform="rotate(-90 130 130)"
                  >
                    <title>
                      {`${item.name}: ${formatCurrency(
                        item.value
                      )} (${(
                        (item.value / total) * 100
                      ).toFixed(1)}%)`}
                    </title>
                  </circle>
                );
              })}
            </svg>

            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "7px",
                textAlign: "center",
                width: "54%",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  color: "#62695F",
                }}
              >
                Total expenses
              </span>

              <strong
                style={{
                  fontSize: "clamp(16px, 2vw, 24px)",
                  fontFamily: "var(--font-heading)",
                  fontWeight: 600,
                  color: "#1C211D",
                  overflowWrap: "anywhere",
                }}
              >
                {formatCurrency(total)}
              </strong>
            </div>
          </div>

          <div className="kv-exp-chart-legend">
            {segments.map((item) => (
              <div
                key={item.category}
                className="kv-exp-legend-row"
              >
                <span
                  className="kv-exp-legend-dot"
                  style={{
                    background: item.color,
                  }}
                />

                <div className="kv-exp-legend-name">
                  <strong>{item.name}</strong>

                  <small>
                    {(
                      (item.value / total) * 100
                    ).toFixed(1)}
                    %
                  </small>
                </div>

                <strong>
                  {formatCurrency(item.value)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}