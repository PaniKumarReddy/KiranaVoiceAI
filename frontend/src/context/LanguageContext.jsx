import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  useTranslation,
} from "react-i18next";

import "../i18n";

import useAuth from "../hooks/useAuth";

import authService from "../services/authService";

import {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  getLanguageConfig,
  getI18nLanguage,
  getSpeechLanguage,
} from "../constants/languages";

import {
  getStoredLanguage,
  setStoredLanguage,
} from "../utils/storage";

export const LanguageContext = createContext(null);

const isSupportedLanguage = (language) =>
  SUPPORTED_LANGUAGES.some(
    (item) => item.value === language
  );

export function LanguageProvider({ children }) {
  const { i18n, t } = useTranslation();

  const {
    user,
    isAuthenticated,
    updateUser,
  } = useAuth();

  const [language, setLanguage] = useState(() => {
    const stored = getStoredLanguage();

    return isSupportedLanguage(stored)
      ? stored
      : DEFAULT_LANGUAGE;
  });

  const [changing, setChanging] = useState(false);

  const applyLanguage = useCallback(
    async (newLanguage) => {
      const validLanguage =
        isSupportedLanguage(newLanguage)
          ? newLanguage
          : DEFAULT_LANGUAGE;

      await i18n.changeLanguage(
        getI18nLanguage(validLanguage)
      );

      setLanguage(validLanguage);
      setStoredLanguage(validLanguage);

      document.documentElement.lang =
        getI18nLanguage(validLanguage);

      return validLanguage;
    },
    [i18n]
  );

  useEffect(() => {
    const preferredLanguage =
      user?.preferredLanguage;

    if (
      isAuthenticated &&
      isSupportedLanguage(preferredLanguage)
    ) {
      applyLanguage(preferredLanguage).catch(
        console.error
      );
    } else {
      applyLanguage(getStoredLanguage()).catch(
        console.error
      );
    }
  }, [
    user?.id,
    user?.preferredLanguage,
    isAuthenticated,
    applyLanguage,
  ]);

  const changeLanguage = useCallback(
    async (newLanguage) => {
      if (!isSupportedLanguage(newLanguage)) {
        throw new Error(
          "Unsupported language selected."
        );
      }

      setChanging(true);

      try {
        if (isAuthenticated) {
          const updatedUser =
            await authService.updatePreferredLanguage(
              newLanguage
            );

          if (updatedUser?.id === user?.id) {
            updateUser(updatedUser);
          }
        }

        await applyLanguage(newLanguage);

        return newLanguage;
      } finally {
        setChanging(false);
      }
    },
    [
      isAuthenticated,
      user?.id,
      updateUser,
      applyLanguage,
    ]
  );

  const languageConfig = useMemo(
    () => getLanguageConfig(language),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      languageConfig,
      changing,

      languages: SUPPORTED_LANGUAGES,

      speechLanguage:
        getSpeechLanguage(language),

      i18nLanguage:
        getI18nLanguage(language),

      changeLanguage,
      t,
    }),
    [
      language,
      languageConfig,
      changing,
      changeLanguage,
      t,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}