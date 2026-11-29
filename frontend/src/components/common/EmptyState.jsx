import { Inbox } from "lucide-react";

import Button from "./Button";
import useLanguage from "../../hooks/useLanguage";

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  actionIcon,
  onAction,
  compact = false,
}) {
  const { t } = useLanguage();

  return (
    <div
      className={[
        "kv-empty-state",
        compact ? "kv-empty-state--compact" : "",
      ].filter(Boolean).join(" ")}
    >
      <div className="kv-empty-state__icon">
        <Icon size={32} strokeWidth={1.6} />
      </div>

      <h3>
        {title || t("common.noData")}
      </h3>

      {description && (
        <p>{description}</p>
      )}

      {actionLabel && onAction && (
        <Button
          icon={actionIcon}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}