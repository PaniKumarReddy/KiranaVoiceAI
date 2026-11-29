import {
  AudioLines,
  Mic,
  ReceiptText,
  PackageCheck,
  BookOpen,
  ShieldCheck,
} from "lucide-react";

import BrandLogo from "../components/common/BrandLogo";

import LanguageSelector from "../components/common/LanguageSelector";

import useLanguage from "../hooks/useLanguage";

import "../styles/auth.css";

const FEATURES = [
  {
    icon: Mic,
    label: "Voice-powered operations",
  },
  {
    icon: ReceiptText,
    label: "Smart billing",
  },
  {
    icon: PackageCheck,
    label: "Inventory management",
  },
  {
    icon: BookOpen,
    label: "Digital Khata",
  },
];

const WAVE_HEIGHTS = [
  15, 25, 39, 60, 84,
  110, 84, 60, 39, 25, 15,
];

export default function AuthLayout({
  children,
  variant = "login",
}) {
  const { t } = useLanguage();

  return (
    <main
      className={`auth-layout auth-layout--${variant}`}
    >
      <aside className="auth-brand-panel">
        <div className="auth-brand-panel__top">
          <BrandLogo light />
        </div>

        <div className="auth-brand-panel__body">
          <div className="auth-eyebrow">
            <span />
            BUILT FOR BHARAT
          </div>

          <h1 className="auth-hero-title">
            Your voice.
            <br />

            Your business.
            <br />

            <span>Your future.</span>
          </h1>

          <p className="auth-hero-description">
            Empowering Bharat's small businesses
            through intelligent voice-powered
            business management.
          </p>

          <div
            className="auth-voice-visual"
            aria-hidden="true"
          >
            <div className="auth-voice-ring auth-voice-ring--outer" />

            <div className="auth-voice-ring auth-voice-ring--inner" />

            <div className="auth-waveform">
              {WAVE_HEIGHTS.map((height, index) => (
                <span
                  key={index}
                  style={{
                    "--wave-height": `${height}px`,
                    "--wave-delay": `${index * 90}ms`,
                  }}
                />
              ))}
            </div>

            <div className="auth-voice-indicator">
              <AudioLines size={15} />

              <span>Powered by your voice</span>
            </div>
          </div>

          <div className="auth-feature-grid">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="auth-feature"
              >
                <div className="auth-feature__icon">
                  <Icon size={19} />
                </div>

                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="auth-brand-panel__footer">
          <span className="auth-brand-panel__footer-dot" />

          Designed for India's local businesses.
        </div>
      </aside>

      <section className="auth-main-panel">
        <header className="auth-main-header">
          <div className="auth-mobile-brand">
            <BrandLogo />
          </div>

          <LanguageSelector />
        </header>

        <div className="auth-form-wrapper">
          {children}
        </div>

        <footer className="auth-main-footer">
          <div>
            <ShieldCheck size={15} />

            <span>
              Secure access to your business workspace
            </span>
          </div>

          <p>{t("app.tagline")}</p>
        </footer>
      </section>
    </main>
  );
}