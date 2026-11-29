import {
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
  shopPath,
} from "./apiService";

import {
  generateRequestId,
} from "../utils/helpers";

import appConfig from "../config/appConfig";

const baseUrl = (shopId) =>
  shopPath(shopId, "voice");

const sessionUrl = (shopId, sessionId) =>
  `${baseUrl(shopId)}/sessions/${encodeURIComponent(
    sessionId
  )}`;

// ==========================================
// VOICE SESSION MANAGEMENT
// ==========================================

// Start voice session
export const startSession = (
  shopId,
  data = {}
) =>
  apiPost(
    `${baseUrl(shopId)}/sessions`,
    {
      ...data,

      language:
        data.language || appConfig.defaultLanguage,
    }
  );

// Get active voice sessions
export const getActiveSessions = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/sessions`
  );

// Get voice session details
export const getSession = (
  shopId,
  sessionId
) =>
  apiGet(
    sessionUrl(shopId, sessionId)
  );

// ==========================================
// VOICE COMMAND PROCESSING
// ==========================================

// Process spoken or typed command
export const processCommand = (
  shopId,
  data
) =>
  apiPost(
    `${baseUrl(shopId)}/commands`,
    {
      ...data,

      requestId:
        data.requestId || generateRequestId(),
    }
  );

// Confirm pending voice action
export const confirmAction = (
  shopId,
  sessionId,
  requestId = generateRequestId()
) =>
  apiPost(
    `${sessionUrl(shopId, sessionId)}/confirm`,
    null,
    {
      params: { requestId },
    }
  );

// Cancel pending voice action
export const cancelAction = (
  shopId,
  sessionId,
  requestId = generateRequestId()
) =>
  apiPost(
    `${sessionUrl(shopId, sessionId)}/cancel`,
    null,
    {
      params: { requestId },
    }
  );

// ==========================================
// VOICE SESSION SETTINGS
// ==========================================

// Change session language
export const changeLanguage = (
  shopId,
  sessionId,
  language
) =>
  apiPatch(
    `${sessionUrl(shopId, sessionId)}/language`,
    null,
    {
      params: { language },
    }
  );

// Assign a bill to the voice session
export const assignTransaction = (
  shopId,
  sessionId,
  transactionId = null
) =>
  apiPatch(
    `${sessionUrl(shopId, sessionId)}/transaction`,
    null,
    {
      params: { transactionId },
    }
  );

// Reset voice session
export const resetSession = (
  shopId,
  sessionId
) =>
  apiPost(
    `${sessionUrl(shopId, sessionId)}/reset`
  );

// Get voice command history
export const getCommandHistory = (
  shopId,
  sessionId
) =>
  apiGet(
    `${sessionUrl(shopId, sessionId)}/history`
  );

// Get supported voice commands
export const getSupportedCommands = (
  shopId,
  language = appConfig.defaultLanguage
) =>
  apiGet(
    `${baseUrl(shopId)}/supported-commands`,
    { language }
  );

// Get supported languages
export const getSupportedLanguages = (shopId) =>
  apiGet(
    `${baseUrl(shopId)}/languages`
  );

// End voice session
export const endSession = (
  shopId,
  sessionId
) =>
  apiDelete(
    sessionUrl(shopId, sessionId)
  );

// ==========================================
// VOICE RESPONSE HELPERS
// ==========================================

export const isConfirmationRequired = (response) =>
  response?.confirmationRequired === true;

export const isClarificationRequired = (response) =>
  response?.clarificationRequired === true;

export const isActionCompleted = (response) =>
  response?.success === true &&
  response?.actionCompleted === true;

export const getAssistantMessage = (response) =>
  response?.assistantMessage ||
  response?.spokenResponse ||
  response?.errorMessage ||
  "I could not process your request.";

export const getSpokenResponse = (response) =>
  response?.spokenResponse ||
  response?.assistantMessage ||
  "";

const voiceService = {
  startSession,
  getActiveSessions,
  getSession,
  processCommand,
  confirmAction,
  cancelAction,
  changeLanguage,
  assignTransaction,
  resetSession,
  getCommandHistory,
  getSupportedCommands,
  getSupportedLanguages,
  endSession,
  isConfirmationRequired,
  isClarificationRequired,
  isActionCompleted,
  getAssistantMessage,
  getSpokenResponse,
};

export default voiceService;