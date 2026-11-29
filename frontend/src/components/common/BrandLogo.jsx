import { AudioLines } from "lucide-react";

export default function BrandLogo({
  light = false,
  compact = false,
  showTagline = false,
  className = "",
}) {
  return (
    <div
      className={[
        "kv-brand",
        light ? "kv-brand--light" : "",
        compact ? "kv-brand--compact" : "",
        className,
      ].filter(Boolean).join(" ")}
      aria-label="KiranaVoice AI"
    >
      <div className="kv-brand__icon">
        <AudioLines
          size={27}
          strokeWidth={2}
          aria-hidden="true"
        />
      </div>

      {!compact && (
        <div className="kv-brand__content">
          <span className="kv-brand__name">
            KiranaVoice <span>AI</span>
          </span>

          {showTagline && (
            <span className="kv-brand__tagline">
              Your voice. Your business.
            </span>
          )}
        </div>
      )}
    </div>
  );
}