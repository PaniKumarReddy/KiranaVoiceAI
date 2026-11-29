import {
  Languages,
  ChevronDown,
} from "lucide-react";

import useLanguage from "../../hooks/useLanguage";
import useToast from "../../hooks/useToast";

export default function LanguageSelector({
  className = "",
}) {
  const {
    language,
    languages,
    changing,
    changeLanguage,
    t,
  } = useLanguage();

  const { showApiError } = useToast();

  const handleChange = async (event) => {
    try {
      await changeLanguage(event.target.value);
    } catch (error) {
      showApiError(
        error,
        "Unable to change language."
      );
    }
  };

  return (
    <div
      className={`kv-language-selector ${className}`}
    >
      <Languages size={17} aria-hidden="true" />

      <select
        value={language}
        onChange={handleChange}
        disabled={changing}
        aria-label={t("common.language")}
      >
        {languages.map((item) => (
          <option
            key={item.value}
            value={item.value}
          >
            {item.nativeName}
          </option>
        ))}
      </select>

      <ChevronDown
        size={14}
        className="kv-language-selector__arrow"
        aria-hidden="true"
      />
    </div>
  );
}