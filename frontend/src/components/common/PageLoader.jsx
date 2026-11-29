import { AudioLines } from "lucide-react";

import {
  useTranslation,
} from "react-i18next";

export default function PageLoader({
  message,
  fullScreen = true,
}) {
  const { t } = useTranslation();

  const containerStyle = {
    minHeight: fullScreen ? "100dvh" : "260px",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    background: "var(--color-background)",
  };

  const contentStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    textAlign: "center",
  };

  const logoContainerStyle = {
    position: "relative",
    width: "100px",
    height: "100px",
    display: "grid",
    placeItems: "center",
  };

  const spinnerStyle = {
    position: "absolute",
    inset: 0,
    border: "2px solid var(--color-border)",
    borderTopColor: "var(--color-focus)",
    borderRadius: "50%",
    animation: "kv-spin 1s linear infinite",
  };

  const logoStyle = {
    width: "76px",
    height: "76px",
    display: "grid",
    placeItems: "center",
    borderRadius: "50%",
    background: "var(--color-carbon)",
    color: "var(--color-citron)",
  };

  return (
    <div
      style={containerStyle}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div style={contentStyle}>
        <div
          style={logoContainerStyle}
          aria-hidden="true"
        >
          <div style={spinnerStyle} />

          <div style={logoStyle}>
            <AudioLines size={36} strokeWidth={1.8} />
          </div>
        </div>

        <h2
          style={{
            fontFamily: "var(--font-heading)",
            color: "var(--color-carbon)",
            fontSize: "26px",
          }}
        >
          KiranaVoice AI
        </h2>

        <p
          style={{
            color: "var(--color-text-secondary)",
            fontSize: "14px",
          }}
        >
          {message || t("common.loading")}
        </p>

        <span
          style={{
            color: "var(--color-text-muted)",
            fontSize: "12px",
          }}
        >
          {t("app.tagline")}
        </span>
      </div>
    </div>
  );
}