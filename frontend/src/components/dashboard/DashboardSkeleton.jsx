export default function DashboardSkeleton() {
  return (
    <div
      className="kv-dashboard-skeleton"
      role="status"
      aria-label="Loading dashboard"
      aria-busy="true"
    >
      <div className="kv-dashboard-stats">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            className="kv-skeleton-card"
            key={index}
          >
            <div className="kv-skeleton-line kv-skeleton-line--small" />

            <div className="kv-skeleton-line kv-skeleton-line--large" />

            <div className="kv-skeleton-line kv-skeleton-line--medium" />
          </div>
        ))}
      </div>

      <div className="kv-skeleton-banner" />

      <div className="kv-dashboard-two-column">
        <div className="kv-skeleton-panel" />

        <div className="kv-skeleton-panel" />
      </div>

      <div className="kv-skeleton-panel" />
    </div>
  );
}