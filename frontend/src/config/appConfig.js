const env = import.meta.env;

export const appConfig = Object.freeze({
  appName: env.VITE_APP_NAME || "KiranaVoice AI",

  tagline: "Your voice. Your business.",

  description:
    "Empowering Bharat's small businesses through voice.",

  apiBaseUrl: env.VITE_API_BASE_URL || "/api",

  defaultLanguage:
    env.VITE_DEFAULT_LANGUAGE || "ENGLISH",

  currency: env.VITE_CURRENCY || "INR",

  locale: "en-IN",

  timezone: "Asia/Kolkata",

  voiceEnabled:
    env.VITE_VOICE_ENABLED !== "false",

  requestTimeout: 30000,

  dateFormat: "dd MMM yyyy",

  dateTimeFormat: "dd MMM yyyy, hh:mm a",

  defaultPageSize: 10,

  maxPageSize: 100,

  voiceSessionDuration: 30 * 60 * 1000,

  isDevelopment: env.DEV,

  isProduction: env.PROD,
});

export default appConfig;