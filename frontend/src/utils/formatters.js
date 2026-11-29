import { format, isValid, parseISO } from "date-fns";
import appConfig from "../config/appConfig";
import { PRODUCT_UNIT_LABELS } from "../constants/enums";

const toNumber = (value) => {
  const number = Number(value ?? 0);

  return Number.isFinite(number) ? number : 0;
};

export const formatCurrency = (
  value,
  fractionDigits = 2
) =>
  new Intl.NumberFormat(appConfig.locale, {
    style: "currency",
    currency: appConfig.currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(toNumber(value));

export const formatNumber = (
  value,
  fractionDigits = 0
) =>
  new Intl.NumberFormat(appConfig.locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(toNumber(value));

export const formatQuantity = (value, unit) => {
  const quantity = new Intl.NumberFormat(
    appConfig.locale,
    {
      maximumFractionDigits: 3,
    }
  ).format(toNumber(value));

  const unitLabel = PRODUCT_UNIT_LABELS[unit] || unit || "";

  return `${quantity} ${unitLabel}`.trim();
};

export const formatPercentage = (
  value,
  fractionDigits = 2
) => `${toNumber(value).toFixed(fractionDigits)}%`;

const parseDate = (value) => {
  if (!value) return null;

  const date =
    value instanceof Date
      ? value
      : typeof value === "string"
        ? parseISO(value)
        : new Date(value);

  return isValid(date) ? date : null;
};

export const formatDate = (value) => {
  const date = parseDate(value);

  return date
    ? format(date, appConfig.dateFormat)
    : "—";
};

export const formatDateTime = (value) => {
  const date = parseDate(value);

  return date
    ? format(date, appConfig.dateTimeFormat)
    : "—";
};

export const formatApiDate = (value = new Date()) => {
  const date = parseDate(value);

  return date ? format(date, "yyyy-MM-dd") : "";
};

export const formatTime = (value) => {
  const date = parseDate(value);

  return date ? format(date, "hh:mm a") : "—";
};

export const formatEnumLabel = (value) => {
  if (!value) return "—";

  return String(value)
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

export const formatPhoneNumber = (value) => {
  if (!value) return "—";

  const phone = String(value).replace(/\D/g, "");

  if (phone.length !== 10) {
    return String(value);
  }

  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
};

export const getInitials = (name = "") =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

export const truncateText = (
  value = "",
  maxLength = 50
) => {
  const text = String(value || "");

  return text.length > maxLength
    ? `${text.slice(0, maxLength)}…`
    : text;
};