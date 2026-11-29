import { useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import { TriangleAlert, X } from "lucide-react";

import Button from "./Button";
import useLanguage from "../../hooks/useLanguage";

export default function ConfirmDialog({
  open = false,
  title = "Confirm action",
  message = "Are you sure you want to continue?",
  confirmText,
  cancelText,
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const { t } = useLanguage();

  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    cancelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onCancel?.();
      }

      if (event.key === "Tab") {
        const elements = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex="0"]'
        );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="kv-dialog-overlay"
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onCancel?.();
        }
      }}
    >
      <section
        ref={dialogRef}
        className="kv-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <button
          type="button"
          className="kv-dialog-close"
          aria-label={t("common.close")}
          disabled={loading}
          onClick={onCancel}
        >
          <X size={20} />
        </button>

        <div
          className={`kv-dialog-icon kv-dialog-icon--${variant}`}
        >
          <TriangleAlert size={28} />
        </div>

        <h2 id={titleId}>{title}</h2>

        <p id={descriptionId}>{message}</p>

        <div className="kv-dialog-actions">
          <button
            ref={cancelRef}
            type="button"
            className="kv-button kv-button--outline"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelText || t("common.cancel")}
          </button>

          <Button
            variant={variant}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmText || t("common.confirm")}
          </Button>
        </div>
      </section>
    </div>,
    document.body
  );
}