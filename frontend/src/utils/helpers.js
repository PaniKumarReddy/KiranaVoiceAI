export const generateRequestId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);

    globalThis.crypto.getRandomValues(bytes);

    return Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");
  }

  throw new Error(
    "Secure request ID generation is unavailable."
  );
};

export const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const responseData = error?.response?.data;

  if (typeof responseData?.message === "string") {
    return responseData.message;
  }

  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  if (error?.code === "ERR_NETWORK") {
    return "Unable to connect to the server.";
  }

  return error?.message || fallback;
};

export const getValidationErrors = (error) =>
  error?.response?.data?.validationErrors || {};

export const classNames = (...classes) =>
  classes.filter(Boolean).join(" ");

export const normalizeText = (value = "") =>
  String(value || "").trim().replace(/\s+/g, " ");

export const toNumber = (value, fallback = 0) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
};

export const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max);

export const calculatePercentage = (
  value,
  total
) => {
  const denominator = toNumber(total);

  if (denominator === 0) return 0;

  return (toNumber(value) / denominator) * 100;
};

export const sortByName = (items = []) =>
  [...items].sort((first, second) =>
    String(first.name || "").localeCompare(
      String(second.name || "")
    )
  );

export const downloadFile = (
  content,
  filename,
  type = "text/plain;charset=utf-8"
) => {
  const blob =
    content instanceof Blob
      ? content
      : new Blob([content], { type });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const isSpeechRecognitionSupported = () =>
  typeof window !== "undefined" &&
  Boolean(
    window.SpeechRecognition ||
    window.webkitSpeechRecognition
  );

export const isSpeechSynthesisSupported = () =>
  typeof window !== "undefined" &&
  "speechSynthesis" in window;