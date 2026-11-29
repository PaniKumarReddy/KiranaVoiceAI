import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function PageHeader({
  title,
  description,
  eyebrow,
  breadcrumbs = [],
  actions,
  children,
}) {
  return (
    <section className="kv-page-header">
      {breadcrumbs.length > 0 && (
        <nav
          className="kv-breadcrumbs"
          aria-label="Breadcrumb"
        >
          {breadcrumbs.map((item, index) => (
            <div
              className="kv-breadcrumbs__item"
              key={`${item.label}-${index}`}
            >
              {index > 0 && (
                <ChevronRight size={13} />
              )}

              {item.to ? (
                <Link to={item.to}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page">
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </nav>
      )}

      <div className="kv-page-header__main">
        <div className="kv-page-header__content">
          {eyebrow && (
            <span className="kv-page-header__eyebrow">
              {eyebrow}
            </span>
          )}

          <h1>{title}</h1>

          {description && (
            <p>{description}</p>
          )}
        </div>

        {actions && (
          <div className="kv-page-header__actions">
            {actions}
          </div>
        )}
      </div>

      {children}
    </section>
  );
}