import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export default function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [error, setError] = useState("");

  const utteranceRef = useRef(null);

  const supported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  useEffect(() => {
    if (!supported) return;

    const synthesis = window.speechSynthesis;

    const loadVoices = () => {
      setVoices(synthesis.getVoices());
    };

    loadVoices();

    synthesis.addEventListener(
      "voiceschanged",
      loadVoices
    );

    return () => {
      synthesis.removeEventListener(
        "voiceschanged",
        loadVoices
      );

      utteranceRef.current = null;
      synthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    utteranceRef.current = null;

    if (supported) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text, language = "en-IN") => {
      if (!supported || !text?.trim()) return;

      stop();
      setError("");

      const utterance =
        new SpeechSynthesisUtterance(text);

      utterance.lang = language;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      const languagePrefix =
        language.split("-")[0].toLowerCase();

      const matchingVoice =
        voices.find(
          (voice) =>
            voice.lang.toLowerCase() ===
            language.toLowerCase()
        ) ||
        voices.find(
          (voice) =>
            voice.lang
              .toLowerCase()
              .split("-")[0] === languagePrefix
        );

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utteranceRef.current = utterance;

      utterance.onstart = () => {
        if (utteranceRef.current === utterance) {
          setSpeaking(true);
        }
      };

      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeaking(false);
        }
      };

      utterance.onerror = (event) => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeaking(false);

          if (
            event.error !== "interrupted" &&
            event.error !== "canceled"
          ) {
            setError(
              "Voice playback is unavailable. Read the response on screen."
            );
          }
        }
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        utteranceRef.current = null;
        setSpeaking(false);
        setError("Unable to play the response.");
      }
    },
    [supported, voices, stop]
  );

  return {
    supported,
    speaking,
    voices,
    error,
    speak,
    stop,
  };
}