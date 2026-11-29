export const APP_NAME = "KiranaVoice AI";

export const APP_TAGLINE =
  "Your voice. Your business.";

export const APP_DESCRIPTION =
  "Empowering Bharat's small businesses through voice.";

export const STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: "kv_access_token",
  USER: "kv_user",
  SHOP: "kv_shop",
  LANGUAGE: "kv_language",
  SIDEBAR_COLLAPSED: "kv_sidebar_collapsed",
});

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
});

export const TOAST_DURATION = Object.freeze({
  SUCCESS: 3000,
  ERROR: 5000,
  WARNING: 4000,
  INFO: 3000,
});

export const VALIDATION_LIMITS = Object.freeze({
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72,
  NAME_MAX: 150,
  EMAIL_MAX: 255,
  PHONE_LENGTH: 10,
  DESCRIPTION_MAX: 255,
  VOICE_TRANSCRIPT_MAX: 5000,
});

export const DEFAULT_LOW_STOCK_THRESHOLD = 5;

export const DATE_FILTERS = Object.freeze({
  TODAY: "TODAY",
  YESTERDAY: "YESTERDAY",
  THIS_WEEK: "THIS_WEEK",
  THIS_MONTH: "THIS_MONTH",
  CUSTOM: "CUSTOM",
});

export const VOICE_STATES = Object.freeze({
  IDLE: "IDLE",
  LISTENING: "LISTENING",
  PROCESSING: "PROCESSING",
  SPEAKING: "SPEAKING",
  CONFIRMATION: "CONFIRMATION",
  COMPLETED: "COMPLETED",
  ERROR: "ERROR",
});