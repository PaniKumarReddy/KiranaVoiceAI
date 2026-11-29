import { Language } from "./enums";

export const SUPPORTED_LANGUAGES = Object.freeze([
  {
    value: Language.ENGLISH,
    label: "English",
    nativeName: "English",
    locale: "en-IN",
    i18nCode: "en",
    speechCode: "en-IN",
    fontFamily: "Inter",
  },
  {
    value: Language.HINDI,
    label: "Hindi",
    nativeName: "हिन्दी",
    locale: "hi-IN",
    i18nCode: "hi",
    speechCode: "hi-IN",
    fontFamily: "Noto Sans Devanagari",
  },
  {
    value: Language.TELUGU,
    label: "Telugu",
    nativeName: "తెలుగు",
    locale: "te-IN",
    i18nCode: "te",
    speechCode: "te-IN",
    fontFamily: "Noto Sans Telugu",
  },
  {
    value: Language.KANNADA,
    label: "Kannada",
    nativeName: "ಕನ್ನಡ",
    locale: "kn-IN",
    i18nCode: "kn",
    speechCode: "kn-IN",
    fontFamily: "Noto Sans Kannada",
  },
  {
    value: Language.TAMIL,
    label: "Tamil",
    nativeName: "தமிழ்",
    locale: "ta-IN",
    i18nCode: "ta",
    speechCode: "ta-IN",
    fontFamily: "Noto Sans Tamil",
  },
]);

export const DEFAULT_LANGUAGE = Language.ENGLISH;

export const getLanguageConfig = (language) =>
  SUPPORTED_LANGUAGES.find(
    (item) => item.value === language
  ) || SUPPORTED_LANGUAGES[0];

export const getSpeechLanguage = (language) =>
  getLanguageConfig(language).speechCode;

export const getI18nLanguage = (language) =>
  getLanguageConfig(language).i18nCode;

export const getLanguageName = (language) =>
  getLanguageConfig(language).nativeName;