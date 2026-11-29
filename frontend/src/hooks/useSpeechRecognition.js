import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export default function useSpeechRecognition({
  language = "en-IN",
  onTranscript,
} = {}) {
  const recognitionRef = useRef(null);
  const callbackRef = useRef(onTranscript);

  const [listening, setListening] = useState(false);
  const [interimTranscript, setInterimTranscript] =
    useState("");
  const [error, setError] = useState("");

  const Recognition =
    typeof window !== "undefined"
      ? window.SpeechRecognition ||
        window.webkitSpeechRecognition
      : null;

  const supported = Boolean(Recognition);

  useEffect(() => {
    callbackRef.current = onTranscript;
  }, [onTranscript]);

  const abort = useCallback(() => {
    const recognition = recognitionRef.current;

    recognitionRef.current = null;

    if (recognition) {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onstart = null;

      try {
        recognition.abort();
      } catch {
        // Recognition is already inactive.
      }
    }

    setListening(false);
    setInterimTranscript("");
  }, []);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;

      if (recognition) {
        recognition.onresult = null;
        recognition.onend = null;
        recognition.onerror = null;
        recognition.onstart = null;

        try {
          recognition.abort();
        } catch {
          // Recognition is already inactive.
        }
      }

      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    abort();
  }, [language, abort]);

  const start = useCallback(() => {
    if (!Recognition) {
      setError(
        "Speech recognition is unavailable. Use Wispr Flow or type your command."
      );
      return;
    }

    if (recognitionRef.current) return;

    setError("");
    setInterimTranscript("");

    const recognition = new Recognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      if (recognitionRef.current === recognition) {
        setListening(true);
      }
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      let finalText = "";
      let interimText = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index++
      ) {
        const result = event.results[index];
        const text = result[0].transcript;

        if (result.isFinal) {
          finalText += `${text} `;
        } else {
          interimText += text;
        }
      }

      setInterimTranscript(interimText);

      if (finalText.trim()) {
        callbackRef.current?.(finalText.trim());
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      const messages = {
        "not-allowed":
          "Microphone permission was denied.",
        "audio-capture":
          "No working microphone was detected.",
        "no-speech":
          "No speech detected. Please try again.",
        network:
          "Speech recognition network error. Try typing your command.",
        "language-not-supported":
          "This speech language is not supported by your browser.",
      };

      if (event.error !== "aborted") {
        setError(
          messages[event.error] ||
            "Unable to recognize speech."
        );
      }

      setListening(false);
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListening(false);
        setInterimTranscript("");
      }
    };

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError("Unable to start the microphone.");
    }
  }, [Recognition, language]);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      abort();
    }
  }, [abort]);

  return {
    supported,
    listening,
    interimTranscript,
    error,
    start,
    stop,
    abort,
  };
}