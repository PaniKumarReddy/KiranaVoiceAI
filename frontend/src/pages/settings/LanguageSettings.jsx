import { useEffect, useState } from "react";

import {
  Languages,
  Volume2,
  VolumeX,
  CheckCircle2,
  Circle,
  Save,
  Mic,
  Globe,
  Info,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";

import useLanguage from "../../hooks/useLanguage";
import useSpeechSynthesis from "../../hooks/useSpeechSynthesis";
import useToast from "../../hooks/useToast";

import {
  SUPPORTED_LANGUAGES,
  getSpeechLanguage,
} from "../../constants/languages";

import "../../styles/settings.css";

const LANGUAGE_SYMBOLS = {
  ENGLISH: "En",
  HINDI: "अ",
  TELUGU: "అ",
  KANNADA: "ಅ",
  TAMIL: "அ",
};

const PREVIEWS = {
  ENGLISH:
    "Hello! Welcome to KiranaVoice AI. How can I help you today?",

  HINDI:
    "नमस्कार! किराना वॉइस एआई में आपका स्वागत है। आज मैं आपकी कैसे मदद कर सकता हूँ?",

  TELUGU:
    "నమస్కారం! కిరాణా వాయిస్ ఏఐకి స్వాగతం. ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",

  KANNADA:
    "ನಮಸ್ಕಾರ! ಕಿರಾಣಾ ವಾಯ್ಸ್ ಎಐಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",

  TAMIL:
    "வணக்கம்! கிரானா வாய்ஸ் ஏஐக்கு வரவேற்கிறோம். இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
};

export default function LanguageSettings() {
  const {
    language,
    changeLanguage,
    changing,
  } = useLanguage();

  const toast = useToast();
  const speech = useSpeechSynthesis();

  const [selected, setSelected] = useState(
    language || "ENGLISH"
  );

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSelected(language || "ENGLISH");
  }, [language]);

  const selectedLanguage =
    SUPPORTED_LANGUAGES.find(
      (item) => item.value === selected
    ) || SUPPORTED_LANGUAGES[0];

  const handleSave = async () => {
    if (
      saving ||
      changing ||
      selected === language
    ) {
      return;
    }

    setSaving(true);

    try {
      await changeLanguage(selected);

      toast.success(
        "Language preference updated."
      );
    } catch (error) {
      toast.showApiError(
        error,
        "Unable to update language preference."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    if (speech.speaking) {
      speech.stop();
      return;
    }

    speech.speak(
      PREVIEWS[selected],
      getSpeechLanguage(selected)
    );
  };

  const handleSelect = (value) => {
    speech.stop();
    setSelected(value);
  };

  return (
    <div className="kv-settings-page">
      <PageHeader
        eyebrow="PERSONAL PREFERENCES"
        title="Language settings"
        description="Choose the language that feels natural to you."
      />

      <section className="kv-settings-hero">
        <div className="kv-settings-hero-icon">
          <Languages size={32} />
        </div>

        <div className="kv-settings-hero-content">
          <span>BUILT FOR BHARAT</span>

          <h2>Your language. Your comfort.</h2>

          <p>
            Manage your business in your preferred
            language.
          </p>
        </div>
      </section>

      <section className="kv-settings-card">
        <div className="kv-settings-card-heading">
          <div>
            <h2>Preferred language</h2>

            <p>
              Select one of our five supported languages.
            </p>
          </div>

          <Globe size={25} />
        </div>

        <div
          className="kv-settings-language-grid"
          role="radiogroup"
          aria-label="Preferred language"
        >
          {SUPPORTED_LANGUAGES.map((item) => (
            <label
              key={item.value}
              className={`kv-settings-language-option ${
                selected === item.value
                  ? "is-selected"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="preferredLanguage"
                value={item.value}
                checked={selected === item.value}
                disabled={saving || changing}
                onChange={() =>
                  handleSelect(item.value)
                }
              />

              <span className="kv-settings-language-symbol">
                {LANGUAGE_SYMBOLS[item.value]}
              </span>

              <span className="kv-settings-language-text">
                <strong>{item.nativeName}</strong>

                <small>{item.label}</small>

                {language === item.value && (
                  <span className="kv-settings-current-label">
                    Current preference
                  </span>
                )}
              </span>

              {selected === item.value ? (
                <CheckCircle2
                  size={22}
                  className="kv-settings-language-check"
                />
              ) : (
                <Circle size={22} />
              )}
            </label>
          ))}
        </div>
      </section>

      <section className="kv-settings-voice-preview">
        <div className="kv-settings-preview-heading">
          <span>
            <Volume2 size={23} />
          </span>

          <div>
            <h2>Voice preview</h2>

            <p>{selectedLanguage.nativeName}</p>
          </div>
        </div>

        <p className="kv-settings-preview-text">
          {PREVIEWS[selected]}
        </p>

        <Button
          icon={speech.speaking ? VolumeX : Volume2}
          disabled={!speech.supported}
          onClick={handlePreview}
        >
          {speech.speaking
            ? "Stop preview"
            : "Listen to voice"}
        </Button>

        {(!speech.supported || speech.error) && (
          <p className="kv-settings-preview-warning">
            {speech.error ||
              "Voice playback is unavailable in this browser."}
          </p>
        )}
      </section>

      <div className="kv-settings-feature-grid">
        <section className="kv-settings-card">
          <span className="kv-settings-feature-icon">
            <Globe size={24} />
          </span>

          <h3>Interface language</h3>

          <p>
            Supported navigation labels and common
            interface text follow your selected language.
          </p>
        </section>

        <section className="kv-settings-card">
          <span className="kv-settings-feature-icon">
            <Mic size={24} />
          </span>

          <h3>Voice conversations</h3>

          <p>
            New voice conversations use your preferred
            language by default. You can also change
            the language within the voice assistant.
          </p>
        </section>
      </div>

      <div className="kv-settings-note">
        <Info size={21} />

        <p>
          Speech recognition and voice playback depend
          on your browser and available language voices.
          Some business screens and detailed responses
          currently remain in English.
        </p>
      </div>

      <div className="kv-settings-save-bar">
        <div>
          <strong>Selected preference</strong>

          <p>
            {selectedLanguage.nativeName}
            {" — "}
            {selectedLanguage.label}
          </p>
        </div>

        <div className="kv-settings-save-actions">
          <Button
            variant="outline"
            disabled={
              saving ||
              changing ||
              selected === language
            }
            onClick={() => handleSelect(language)}
          >
            Cancel
          </Button>

          <Button
            icon={Save}
            loading={saving || changing}
            disabled={selected === language}
            onClick={handleSave}
          >
            Save preference
          </Button>
        </div>
      </div>
    </div>
  );
}