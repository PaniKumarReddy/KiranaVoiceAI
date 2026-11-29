import {
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { formatApiDate } from "../../utils/formatters";

const PERIODS = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "CUSTOM", label: "Custom range" },
];

export default function ReportFilters({
  filters,
  onChange,
  onApply,
  loading,
  error,
}) {
  const today = formatApiDate();

  const change = (name, value) => {
    onChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <section className="kv-report-panel">
      <div className="kv-report-panel-heading">
        <div>
          <h2>Report period</h2>
          <p>Select the period you want to analyse.</p>
        </div>

        <CalendarDays size={22} />
      </div>

      <div className="kv-report-periods">
        {PERIODS.map((period) => (
          <button
            key={period.value}
            type="button"
            aria-pressed={
              filters.period === period.value
            }
            className={`kv-report-period ${
              filters.period === period.value
                ? "is-active"
                : ""
            }`}
            onClick={() =>
              change("period", period.value)
            }
          >
            {period.label}
          </button>
        ))}
      </div>

      <form
        className="kv-report-filter-form"
        onSubmit={(event) => {
          event.preventDefault();
          onApply();
        }}
      >
        {["DAILY", "WEEKLY"].includes(
          filters.period
        ) && (
          <label className="kv-report-field">
            {filters.period === "WEEKLY"
              ? "Select a date within the week"
              : "Report date"}

            <input
              type="date"
              value={filters.date}
              max={today}
              required
              onChange={(event) =>
                change("date", event.target.value)
              }
            />
          </label>
        )}

        {filters.period === "MONTHLY" && (
          <label className="kv-report-field">
            Report month

            <input
              type="month"
              value={filters.month}
              max={today.slice(0, 7)}
              required
              onChange={(event) =>
                change("month", event.target.value)
              }
            />
          </label>
        )}

        {filters.period === "CUSTOM" && (
          <>
            <label className="kv-report-field">
              Start date

              <input
                type="date"
                value={filters.startDate}
                max={today}
                required
                onChange={(event) =>
                  change(
                    "startDate",
                    event.target.value
                  )
                }
              />
            </label>

            <label className="kv-report-field">
              End date

              <input
                type="date"
                value={filters.endDate}
                min={filters.startDate}
                max={today}
                required
                onChange={(event) =>
                  change(
                    "endDate",
                    event.target.value
                  )
                }
              />
            </label>
          </>
        )}

        <button
          type="submit"
          className="kv-report-button"
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={
              loading ? "kv-report-spin" : ""
            }
          />

          {loading
            ? "Generating..."
            : "Generate report"}
        </button>
      </form>

      {error && (
        <div
          className="kv-report-error"
          role="alert"
        >
          {error}
        </div>
      )}
    </section>
  );
}