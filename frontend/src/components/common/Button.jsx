import { LoaderCircle } from "lucide-react";

export default function Button({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled = false,
  fullWidth = false,
  icon: Icon,
  rightIcon: RightIcon,
  className = "",
  ...rest
}) {
  const classes = [
    "kv-button",
    `kv-button--${variant}`,
    `kv-button--${size}`,
    fullWidth ? "kv-button--full" : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading ? (
        <LoaderCircle
          size={19}
          className="kv-button__spinner"
          aria-hidden="true"
        />
      ) : Icon ? (
        <Icon size={18} aria-hidden="true" />
      ) : null}

      <span>
        {loading && loadingText
          ? loadingText
          : children}
      </span>

      {!loading && RightIcon && (
        <RightIcon
          size={18}
          aria-hidden="true"
        />
      )}
    </button>
  );
}