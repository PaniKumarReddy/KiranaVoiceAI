export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  variant = "default",
  valueColor = "default",
  onClick,
}) {
  const Component = onClick ? "button" : "article";

  return (
    <Component
      className={[
        "kv-stat-card",
        `kv-stat-card--${variant}`,
        onClick ? "kv-stat-card--clickable" : "",
      ].filter(Boolean).join(" ")}
      {...(onClick ? { type: "button", onClick } : {})}
    >
      <div className="kv-stat-card__header">
        <span className="kv-stat-card__title">
          {title}
        </span>

        {Icon && (
          <div className="kv-stat-card__icon">
            <Icon size={20} strokeWidth={1.8} />
          </div>
        )}
      </div>

      <strong
        className={`kv-stat-card__value kv-stat-card__value--${valueColor}`}
      >
        {value}
      </strong>

      {description && (
        <p className="kv-stat-card__description">
          {description}
        </p>
      )}
    </Component>
  );
}