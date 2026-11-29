import { useId } from "react";

import {
  CircleAlert,
} from "lucide-react";

export default function FormInput({
  label,
  name,
  id,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  helperText,
  icon: Icon,
  rightElement,
  required = false,
  disabled = false,
  className = "",
  ...rest
}) {
  const generatedId = useId();

  const inputId = id || generatedId;

  const descriptionId = `${inputId}-description`;

  return (
    <div
      className={`kv-field ${className}`}
    >
      {label && (
        <label
          className="kv-field__label"
          htmlFor={inputId}
        >
          {label}

          {required && (
            <span className="kv-field__required">
              *
            </span>
          )}
        </label>
      )}

      <div
        className={[
          "kv-field__control",
          error ? "kv-field__control--error" : "",
          disabled ? "kv-field__control--disabled" : "",
        ].filter(Boolean).join(" ")}
      >
        {Icon && (
          <Icon
            size={18}
            className="kv-field__icon"
            aria-hidden="true"
          />
        )}

        <input
          {...rest}
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error || helperText
              ? descriptionId
              : undefined
          }
        />

        {rightElement}
      </div>

      {error ? (
        <div
          id={descriptionId}
          className="kv-field__error"
          role="alert"
        >
          <CircleAlert size={14} />

          <span>{error}</span>
        </div>
      ) : helperText ? (
        <p
          id={descriptionId}
          className="kv-field__helper"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}