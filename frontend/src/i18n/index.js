import i18n from "i18next";

import {
  initReactI18next,
} from "react-i18next";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import te from "./locales/te.json";
import kn from "./locales/kn.json";
import ta from "./locales/ta.json";

import {
  getStoredLanguage,
} from "../utils/storage";

import {
  getI18nLanguage,
} from "../constants/languages";

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  te: { translation: te },
  kn: { translation: kn },
  ta: { translation: ta },
};

i18n
  .use(initReactI18next)
  .init({
    resources,

    lng: getI18nLanguage(
      getStoredLanguage()
    ),

    fallbackLng: "en",

    supportedLngs: [
      "en",
      "hi",
      "te",
      "kn",
      "ta",
    ],

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },

    returnNull: false,
  });

export default i18n;