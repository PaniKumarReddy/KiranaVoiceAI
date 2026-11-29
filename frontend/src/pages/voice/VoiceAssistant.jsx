import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useSearchParams,
  Link,
} from "react-router-dom";

import {
  AudioLines,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  Mic,
  Languages,
  Info,
  Keyboard,
  LoaderCircle,
  TriangleAlert,
  ReceiptText,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import VoiceOrb from "../../components/voice/VoiceOrb";
import VoiceMessage from "../../components/voice/VoiceMessage";
import VoiceSuggestions from "../../components/voice/VoiceSuggestions";

import useShop from "../../hooks/useShop";
import useLanguage from "../../hooks/useLanguage";
import useSpeechRecognition from "../../hooks/useSpeechRecognition";
import useSpeechSynthesis from "../../hooks/useSpeechSynthesis";

import {
  startSession,
  processCommand,
  confirmAction,
  cancelAction,
  changeLanguage as changeSessionLanguage,
  resetSession,
  endSession,
} from "../../services/voiceService";

import {
  SUPPORTED_LANGUAGES,
  getSpeechLanguage,
} from "../../constants/languages";

import {
  generateRequestId,
  getErrorMessage,
} from "../../utils/helpers";

import {
  getBillDetailsRoute,
} from "../../constants/routes";

import "../../styles/voice.css";

const GREETINGS = {
  ENGLISH: "How can I help you today?",
  HINDI: "आज मैं आपकी कैसे मदद कर सकता हूँ?",
  TELUGU: "ఈరోజు నేను మీకు ఎలా సహాయం చేయగలను?",
  KANNADA: "ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
  TAMIL: "இன்று நான் உங்களுக்கு எப்படி உதவலாம்?",
};

function createMessage(
  role,
  text,
  result = null,
  language = "ENGLISH"
) {
  return {
    id: generateRequestId(),
    role,
    text,
    result,
    language,
    createdAt: new Date().toISOString(),
  };
}

export default function VoiceAssistant() {
  const { shopId } = useShop();
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();

  const rawTransactionId =
    Number(searchParams.get("transactionId"));

  const initialTransactionId =
    Number.isSafeInteger(rawTransactionId) &&
    rawTransactionId > 0
      ? rawTransactionId
      : null;

  return (
    <VoiceWorkspace
      key={`${shopId}-${initialTransactionId || "new"}`}
      shopId={shopId}
      initialLanguage={language}
      initialTransactionId={initialTransactionId}
    />
  );
}

function VoiceWorkspace({
  shopId,
  initialLanguage,
  initialTransactionId,
}) {
  const [language, setLanguage] =
    useState(initialLanguage || "ENGLISH");

  const [session, setSession] = useState(null);

  const [messages, setMessages] = useState([
    createMessage(
      "assistant",
      GREETINGS[initialLanguage] || GREETINGS.ENGLISH,
      null,
      initialLanguage
    ),
  ]);

  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const [pendingMessageId, setPendingMessageId] =
    useState(null);

  const [audioEnabled, setAudioEnabled] =
    useState(true);

  const [retryRequest, setRetryRequest] =
    useState(null);

  const [confirmationRejected, setConfirmationRejected] =
    useState(false);

  const sessionRef = useRef(null);
  const activeRef = useRef(false);
  const lockRef = useRef(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const speech = useSpeechSynthesis();

  const speechLanguage = getSpeechLanguage(language);

  const recognition = useSpeechRecognition({
    language: speechLanguage,

    onTranscript: (text) => {
      setTranscript((previous) =>
        `${previous} ${text}`.trim().slice(0, 5000)
      );
    },
  });

  // COMPONENT LIFECYCLE

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
    };
  }, []);

  // SCROLL TO LATEST MESSAGE

  useEffect(() => {
    scrollRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [messages, pendingMessageId, busy]);

  // ADD ASSISTANT RESPONSE

  const addAssistantResponse = (result) => {
    const responseText =
      result?.assistantMessage ||
      result?.errorMessage ||
      "No response was returned.";

    const message = createMessage(
      "assistant",
      responseText,
      result,
      result?.language || language
    );

    setMessages((previous) => [
      ...previous,
      message,
    ]);

    setPendingMessageId(
      result?.confirmationRequired
        ? message.id
        : null
    );

    setConfirmationRejected(false);

    // FIXED: Keep the session reference and state synchronized

    if (result?.transactionId && sessionRef.current) {
      const updatedSession = {
        ...sessionRef.current,
        transactionId: result.transactionId,
      };

      sessionRef.current = updatedSession;

      setSession(updatedSession);
    }

    if (audioEnabled) {
      speech.speak(
        result?.spokenResponse || responseText,
        getSpeechLanguage(result?.language || language)
      );
    }
  };

  // CREATE OR REUSE VOICE SESSION

  const ensureSession = async () => {
    if (sessionRef.current) {
      return sessionRef.current;
    }

    setStarting(true);

    try {
      const created = await startSession(shopId, {
        language,
        transactionId: initialTransactionId,
      });

      if (!created?.sessionId) {
        throw new Error(
          "Unable to create voice session."
        );
      }

      if (!activeRef.current) {
        endSession(shopId, created.sessionId)
          .catch(() => {});

        throw new Error(
          "Voice workspace was closed."
        );
      }

      sessionRef.current = created;

      setSession(created);

      return created;
    } finally {
      if (activeRef.current) {
        setStarting(false);
      }
    }
  };

  // PROCESS VOICE REQUEST

  const runRequest = async (request) => {
    if (
      lockRef.current ||
      !shopId ||
      !activeRef.current
    ) {
      return;
    }

    lockRef.current = true;

    recognition.abort();
    speech.stop();

    setBusy(true);
    setError("");

    try {
      const currentSession = await ensureSession();

      let result;

      if (request.type === "COMMAND") {
        result = await processCommand(shopId, {
          requestId: request.requestId,
          sessionId: currentSession.sessionId,
          transcript: request.text,
          language,
          transactionId:
            currentSession.transactionId || null,
        });
      } else if (request.type === "CONFIRM") {
        result = await confirmAction(
          shopId,
          currentSession.sessionId,
          request.requestId
        );
      } else if (request.type === "CANCEL") {
        result = await cancelAction(
          shopId,
          currentSession.sessionId,
          request.requestId
        );
      }

      if (!result) {
        throw new Error(
          "The server returned an empty voice response."
        );
      }

      if (!activeRef.current) return;

      setRetryRequest(null);

      addAssistantResponse(result);

    } catch (err) {
      if (!activeRef.current) return;

      const errorMessage = getErrorMessage(
        err,
        "Unable to process the voice command."
      );

      setError(errorMessage);

      const statusCode = err?.response?.status;

      const rejectedRequest =
        [400, 404, 409, 422].includes(statusCode);

      // FIXED: Rejected commands can be corrected
      // without locking the conversation.

      if (
        request.type === "COMMAND" &&
        rejectedRequest
      ) {
        setRetryRequest(null);

        setTranscript(request.text || "");

        setConfirmationRejected(false);

      // FIXED: Rejected confirmations can be cancelled
      // instead of permanently disabling the controls.

      } else if (
        request.type === "CONFIRM" &&
        rejectedRequest
      ) {
        setRetryRequest(null);

        setConfirmationRejected(true);

        setError(
          `${errorMessage}. The action could not be completed. ` +
          "Cancel the pending action or start a new conversation."
        );

      // A rejected cancellation can be recovered
      // by resetting the conversation.

      } else if (
        request.type === "CANCEL" &&
        rejectedRequest
      ) {
        setRetryRequest(null);

        setConfirmationRejected(true);

        setError(
          `${errorMessage}. Start a new conversation ` +
          "to clear the pending action."
        );

      // Network errors and uncertain server failures:
      // preserve the original request ID for retry.

      } else {
        setRetryRequest(request);
      }

    } finally {
      lockRef.current = false;

      if (activeRef.current) {
        setBusy(false);
      }
    }
  };

  // SEND COMMAND

  const sendCommand = async (value = transcript) => {
    const text = value.trim();

    if (
      !text ||
      text.length > 5000 ||
      lockRef.current ||
      pendingMessageId ||
      retryRequest
    ) {
      return;
    }

    const request = {
      type: "COMMAND",
      requestId: generateRequestId(),
      text,
    };

    setMessages((previous) => [
      ...previous,
      createMessage(
        "user",
        text,
        null,
        language
      ),
    ]);

    setTranscript("");

    setConfirmationRejected(false);

    await runRequest(request);
  };

  // CONFIRM OR CANCEL PENDING ACTION

  const handleConfirmation = async (confirmed) => {
    if (
      !pendingMessageId ||
      lockRef.current ||
      retryRequest
    ) {
      return;
    }

    // Prevent repeating a definitively rejected confirmation.
    // Cancellation remains available.

    if (confirmed && confirmationRejected) {
      setError(
        "This confirmation was rejected. " +
        "Cancel the pending action and send the command again."
      );

      return;
    }

    await runRequest({
      type: confirmed ? "CONFIRM" : "CANCEL",
      requestId: generateRequestId(),
    });
  };

  // CHANGE CONVERSATION LANGUAGE

  const handleLanguageChange = async (nextLanguage) => {
    if (
      lockRef.current ||
      pendingMessageId ||
      retryRequest ||
      nextLanguage === language
    ) {
      return;
    }

    lockRef.current = true;

    recognition.abort();
    speech.stop();

    setBusy(true);
    setError("");

    try {
      if (sessionRef.current) {
        const updated = await changeSessionLanguage(
          shopId,
          sessionRef.current.sessionId,
          nextLanguage
        );

        if (!activeRef.current) return;

        if (updated?.sessionId) {
          sessionRef.current = updated;
          setSession(updated);
        }
      }

      if (!activeRef.current) return;

      setLanguage(nextLanguage);

      setTranscript("");

      setConfirmationRejected(false);

      setMessages((previous) => [
        ...previous,
        createMessage(
          "assistant",
          GREETINGS[nextLanguage] || GREETINGS.ENGLISH,
          null,
          nextLanguage
        ),
      ]);

    } catch (err) {
      if (activeRef.current) {
        setError(
          getErrorMessage(
            err,
            "Unable to change voice language."
          )
        );
      }

    } finally {
      lockRef.current = false;

      if (activeRef.current) {
        setBusy(false);
      }
    }
  };

  // RESET CONVERSATION

  const handleReset = async () => {
    if (lockRef.current) return;

    const confirmed = window.confirm(
      retryRequest
        ? "A previous request has an uncertain outcome. " +
          "Check your business records before repeating it. " +
          "Start a new conversation?"
        : "Start a new conversation? " +
          "Completed business transactions will not be deleted."
    );

    if (!confirmed) return;

    lockRef.current = true;

    recognition.abort();
    speech.stop();

    setBusy(true);
    setError("");

    try {
      if (sessionRef.current) {
        try {
          const updated = await resetSession(
            shopId,
            sessionRef.current.sessionId
          );

          if (!activeRef.current) return;

          sessionRef.current =
            updated?.sessionId ? updated : null;

          setSession(sessionRef.current);

        } catch (resetError) {
          const statusCode =
            resetError?.response?.status;

          // An expired or missing session can be replaced
          // by a new session on the next command.

          if (statusCode === 404 || statusCode === 410) {
            sessionRef.current = null;
            setSession(null);
          } else {
            throw resetError;
          }
        }
      }

      if (!activeRef.current) return;

      setMessages([
        createMessage(
          "assistant",
          GREETINGS[language] || GREETINGS.ENGLISH,
          null,
          language
        ),
      ]);

      setPendingMessageId(null);
      setRetryRequest(null);
      setConfirmationRejected(false);
      setTranscript("");
      setError("");

    } catch (err) {
      if (activeRef.current) {
        setError(
          getErrorMessage(
            err,
            "Unable to reset the conversation."
          )
        );
      }

    } finally {
      lockRef.current = false;

      if (activeRef.current) {
        setBusy(false);
      }
    }
  };

  // MICROPHONE

  const handleMicrophone = () => {
    if (
      busy ||
      pendingMessageId ||
      retryRequest
    ) {
      return;
    }

    speech.stop();

    if (recognition.listening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  // TOGGLE ASSISTANT AUDIO

  const toggleAudio = () => {
    if (audioEnabled) {
      speech.stop();
    }

    setAudioEnabled((previous) => !previous);
  };

  // SELECT SUGGESTED COMMAND

  const selectSuggestion = (command) => {
    if (
      busy ||
      pendingMessageId ||
      retryRequest
    ) {
      return;
    }

    setTranscript(command);

    inputRef.current?.focus();
  };

  // REPLAY ASSISTANT RESPONSE

  const speakMessage = (message) => {
    recognition.abort();

    speech.speak(
      message.result?.spokenResponse ||
        message.text,
      getSpeechLanguage(
        message.language || language
      )
    );
  };

  // VOICE STATUS

  const status = busy
    ? "PROCESSING"
    : pendingMessageId
    ? "CONFIRMATION"
    : recognition.listening
    ? "LISTENING"
    : speech.speaking
    ? "SPEAKING"
    : "IDLE";

  const inputDisabled =
    busy ||
    Boolean(pendingMessageId) ||
    Boolean(retryRequest);

  const currentTransactionId = session
    ? session.transactionId
    : initialTransactionId;

  return (
    <div className="kv-voice-page">

      <PageHeader
        eyebrow="YOUR INTELLIGENT BUSINESS PARTNER"
        title="Voice Assistant"
        description="Speak naturally. Manage your business effortlessly."
        actions={
          <div className="kv-voice-header-actions">

            <button
              type="button"
              className="kv-voice-button kv-voice-button--secondary"
              onClick={toggleAudio}
              disabled={!speech.supported}
            >
              {audioEnabled ? (
                <Volume2 size={18} />
              ) : (
                <VolumeX size={18} />
              )}

              {audioEnabled ? "Sound on" : "Sound off"}
            </button>

            <button
              type="button"
              className="kv-voice-button kv-voice-button--secondary"
              disabled={busy}
              onClick={handleReset}
            >
              <RotateCcw size={17} />
              New conversation
            </button>

          </div>
        }
      />

      {/* LANGUAGE SELECTOR */}

      <section className="kv-voice-language-bar">

        <div className="kv-voice-language-heading">

          <span>
            <Languages size={23} />
          </span>

          <div>
            <strong>Conversation language</strong>

            <p>
              Choose the language you prefer to speak.
            </p>
          </div>

        </div>

        <select
          value={language}
          disabled={
            inputDisabled || recognition.listening
          }
          onChange={(event) =>
            handleLanguageChange(event.target.value)
          }
          aria-label="Conversation language"
        >
          {SUPPORTED_LANGUAGES.map((item) => (
            <option
              key={item.value}
              value={item.value}
            >
              {item.nativeName} — {item.label}
            </option>
          ))}
        </select>

      </section>

      {/* CURRENT BILL CONTEXT */}

      {currentTransactionId && (
        <div className="kv-voice-linked-bill">

          <ReceiptText size={19} />

          <span>Current bill context</span>

          <Link
            to={getBillDetailsRoute(
              currentTransactionId
            )}
          >
            View bill
          </Link>

        </div>
      )}

      <div className="kv-voice-workspace">

        <div className="kv-voice-main-column">

          {/* VOICE MICROPHONE ORB */}

          <VoiceOrb
            status={status}
            supported={recognition.supported}
            disabled={inputDisabled}
            onMicrophone={handleMicrophone}
            greeting={
              GREETINGS[language] || GREETINGS.ENGLISH
            }
          />

          {/* CONVERSATION PANEL */}

          <section className="kv-voice-panel kv-voice-conversation">

            <div className="kv-voice-panel-heading">

              <div>
                <h2>Conversation</h2>

                <p>
                  Speak, review and confirm your commands.
                </p>
              </div>

              <AudioLines size={24} />

            </div>

            {/* MESSAGE HISTORY */}

            <div
              className="kv-voice-messages"
              role="log"
              aria-label="Voice conversation"
              aria-live="polite"
            >

              {messages.map((message) => (
                <VoiceMessage
                  key={message.id}
                  message={message}
                  pending={
                    message.id === pendingMessageId
                  }
                  busy={
                    busy || Boolean(retryRequest)
                  }
                  onConfirm={() =>
                    handleConfirmation(true)
                  }
                  onCancel={() =>
                    handleConfirmation(false)
                  }
                  onSpeak={speakMessage}
                  onSuggestion={selectSuggestion}
                />
              ))}

              {busy && (
                <div className="kv-voice-processing">

                  <LoaderCircle
                    size={19}
                    className="kv-voice-spin"
                  />

                  {starting
                    ? "Starting voice session..."
                    : "Processing your request..."}

                </div>
              )}

              <div ref={scrollRef} />

            </div>

            {/* LIVE SPEECH TRANSCRIPT */}

            {recognition.interimTranscript && (
              <div className="kv-voice-interim">

                <Mic size={16} />

                {recognition.interimTranscript}

              </div>
            )}

            {/* ERROR RECOVERY */}

            {(error ||
              recognition.error ||
              speech.error) && (

              <div
                className="kv-voice-error"
                role="alert"
              >

                <TriangleAlert size={19} />

                <div>

                  {error ||
                    recognition.error ||
                    speech.error}

                  {retryRequest && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runRequest(retryRequest)
                      }
                    >
                      Retry the same request
                    </button>
                  )}

                  {confirmationRejected &&
                    pendingMessageId &&
                    !retryRequest && (

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleConfirmation(false)
                      }
                    >
                      Cancel failed action
                    </button>

                  )}

                  {(confirmationRejected ||
                    retryRequest) && (

                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleReset}
                    >
                      Start a new conversation
                    </button>

                  )}

                </div>

              </div>
            )}

            {/* CONFIRMATION NOTICE */}

            {pendingMessageId && (
              <div className="kv-voice-input-notice">

                {confirmationRejected
                  ? "The action was rejected. Cancel it or start a new conversation."
                  : "Confirm or cancel the pending action before sending another command."}

              </div>
            )}

            {/* COMMAND INPUT */}

            <form
              className="kv-voice-command-form"
              onSubmit={(event) => {
                event.preventDefault();
                sendCommand();
              }}
            >

              <button
                type="button"
                className={`kv-voice-input-mic ${
                  recognition.listening
                    ? "is-listening"
                    : ""
                }`}
                disabled={
                  inputDisabled ||
                  !recognition.supported
                }
                onClick={handleMicrophone}
                aria-label={
                  recognition.listening
                    ? "Stop microphone"
                    : "Start microphone"
                }
              >
                <Mic size={22} />
              </button>

              <textarea
                ref={inputRef}
                value={transcript}
                onChange={(event) =>
                  setTranscript(event.target.value)
                }
                placeholder="Speak with Wispr Flow or type your command..."
                aria-label="Voice command"
                maxLength={5000}
                rows={2}
                disabled={inputDisabled}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();

                    if (!recognition.listening) {
                      sendCommand();
                    }
                  }
                }}
              />

              <button
                type="submit"
                className="kv-voice-send"
                aria-label="Send command"
                disabled={
                  inputDisabled ||
                  recognition.listening ||
                  !transcript.trim()
                }
              >
                <Send size={21} />
              </button>

            </form>

            {/* INPUT FOOTER */}

            <div className="kv-voice-input-footer">

              <span>
                <Keyboard size={14} />
                Review your command before sending
              </span>

              <span>
                {transcript.length}/5000
              </span>

            </div>

          </section>

        </div>

        {/* RIGHT SIDE PANEL */}

        <aside className="kv-voice-side-column">

          <VoiceSuggestions
            language={language}
            disabled={inputDisabled}
            onSelect={selectSuggestion}
          />

          {/* WISPR FLOW INTEGRATION */}

          <section className="kv-voice-panel">

            <div className="kv-voice-panel-heading">

              <div>
                <h2>Wispr Flow</h2>
                <p>Speak instead of typing.</p>
              </div>

              <AudioLines size={22} />

            </div>

            <div className="kv-voice-wispr">

              <span className="kv-voice-wispr-icon">
                <AudioLines size={30} />
              </span>

              <strong>
                Voice-powered productivity
              </strong>

              <p>
                Use the installed Wispr Flow application
                to dictate commands directly into
                the conversation input.
              </p>

              <ol>
                <li>
                  Focus the command input.
                </li>

                <li>
                  Activate your Wispr Flow shortcut.
                </li>

                <li>
                  Speak your business command.
                </li>

                <li>
                  Review the text and press Send.
                </li>
              </ol>

              <button
                type="button"
                className="kv-voice-button"
                disabled={inputDisabled}
                onClick={() =>
                  inputRef.current?.focus()
                }
              >
                <Keyboard size={17} />
                Focus command input
              </button>

            </div>

          </section>

          {/* SAFETY INFORMATION */}

          <div className="kv-voice-information">

            <Info size={20} />

            <div>

              <strong>
                Your business stays in control
              </strong>

              <p>
                Commands requiring confirmation are
                reviewed before execution. Always
                check product names, quantities and
                payment amounts before confirming.
              </p>

            </div>

          </div>

        </aside>

      </div>

    </div>
  );
}