import {
  VALIDATION_LIMITS,
} from "../constants/appConstants";

export const isRequired = (value) =>
  value !== null &&
  value !== undefined &&
  String(value).trim() !== "";

export const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(value || "").trim()
  );

export const isValidPhone = (value) =>
  /^[6-9]\d{9}$/.test(
    String(value || "").trim()
  );

export const isValidPincode = (value) =>
  /^[1-9]\d{5}$/.test(
    String(value || "").trim()
  );

export const isValidPassword = (value) => {
  const password = String(value || "");

  const byteLength =
    new TextEncoder().encode(password).length;

  return (
    password.length >= VALIDATION_LIMITS.PASSWORD_MIN &&
    byteLength <= VALIDATION_LIMITS.PASSWORD_MAX
  );
};

export const isPositiveNumber = (value) =>
  isRequired(value) &&
  Number.isFinite(Number(value)) &&
  Number(value) > 0;

export const isNonNegativeNumber = (value) =>
  isRequired(value) &&
  Number.isFinite(Number(value)) &&
  Number(value) >= 0;

export const isValidQuantity = (value) =>
  isPositiveNumber(value) &&
  /^\d+(\.\d{1,3})?$/.test(String(value));

export const isValidMoney = (value) =>
  isNonNegativeNumber(value) &&
  /^\d+(\.\d{1,2})?$/.test(String(value));

export const validateRequired = (
  value,
  fieldName
) =>
  isRequired(value)
    ? ""
    : `${fieldName} is required.`;

export const validateEmail = (
  value,
  required = false
) => {
  if (!isRequired(value)) {
    return required ? "Email is required." : "";
  }

  return isValidEmail(value)
    ? ""
    : "Enter a valid email address.";
};

export const validatePhone = (
  value,
  required = false
) => {
  if (!isRequired(value)) {
    return required
      ? "Mobile number is required."
      : "";
  }

  return isValidPhone(value)
    ? ""
    : "Enter a valid 10-digit Indian mobile number.";
};

export const validatePassword = (value) => {
  if (!isRequired(value)) {
    return "Password is required.";
  }

  if (!isValidPassword(value)) {
    return "Password must contain at least 8 characters and not exceed 72 UTF-8 bytes.";
  }

  return "";
};

export const validateConfirmPassword = (
  password,
  confirmPassword
) => {
  if (!isRequired(confirmPassword)) {
    return "Please confirm your password.";
  }

  return password === confirmPassword
    ? ""
    : "Passwords do not match.";
};

export const validateMaxLength = (
  value,
  maxLength,
  fieldName
) =>
  String(value ?? "").length <= maxLength
    ? ""
    : `${fieldName} cannot exceed ${maxLength} characters.`;

export const validateDateRange = (
  startDate,
  endDate
) => {
  if (!startDate || !endDate) {
    return "Select both start and end dates.";
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return "Select valid dates.";
  }

  if (start > end) {
    return "Start date cannot be after end date.";
  }

  return "";
};

export const hasValidationErrors = (errors = {}) =>
  Object.values(errors).some(Boolean);