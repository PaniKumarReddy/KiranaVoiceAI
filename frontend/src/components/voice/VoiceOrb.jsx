import {
  Mic,
  MicOff,
  AudioLines,
  LoaderCircle,
  Volume2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const STATUS = {
  IDLE: "Voice assistant ready",
  LISTENING: "Listening to you",
  PROCESSING: "Understanding your command",
  SPEAKING: "Speaking",
  CONFIRMATION: "Waiting for confirmation",
};

const WAVES = [
  12, 25, 38, 18, 48, 30, 16,
];

export default function VoiceOrb({
  status = "IDLE",
  supported = true,
  disabled = false,
  onMicrophone,
  greeting = "How can I help you today?",
}) {
  const listening = status === "LISTENING";
  const processing = status === "PROCESSING";
  const speaking = status === "SPEAKING";
  const confirmation = status === "CONFIRMATION";

  const animated =
    listening || processing || speaking;

  const Icon = processing
    ? LoaderCircle
    : speaking
    ? Volume2
    : confirmation
    ? ShieldCheck
    : supported
    ? Mic
    : MicOff;

  return (
    <section className="kv-voice-hero">
      <div className="kv-voice-hero-decoration" />

      <div className="kv-voice-status">
        <span
          className={`kv-voice-status-dot ${
            animated ? "is-animated" : ""
          }`}
        />

        <span aria-live="polite">
          {STATUS[status] || STATUS.IDLE}
        </span>
      </div>

      <h2>{greeting}</h2>

      <p>
        Your voice. Your business. Your future.
      </p>

      <div
        className={`kv-voice-orb-area ${
          animated ? "is-animated" : ""
        }`}
      >
        <div className="kv-voice-wave">
          {WAVES.map((height, index) => (
            <span
              key={index}
              style={{
                height,
                animationDelay: `${index * 0.09}s`,
              }}
            />
          ))}
        </div>

        <div className="kv-voice-orb-rings">
          <div className="kv-voice-ring kv-voice-ring--outer" />
          <div className="kv-voice-ring kv-voice-ring--inner" />

          <button
            type="button"
            className={`kv-voice-orb ${
              listening ? "is-listening" : ""
            }`}
            disabled={
              disabled ||
              processing ||
              confirmation ||
              !supported
            }
            onClick={onMicrophone}
            aria-label={
              listening
                ? "Stop listening"
                : "Start microphone"
            }
          >
            <Icon
              size={39}
              strokeWidth={1.8}
              className={
                processing
                  ? "kv-voice-spin"
                  : ""
              }
            />
          </button>
        </div>

        <div className="kv-voice-wave">
          {[...WAVES].reverse().map(
            (height, index) => (
              <span
                key={index}
                style={{
                  height,
                  animationDelay: `${index * 0.09}s`,
                }}
              />
            )
          )}
        </div>
      </div>

      <strong className="kv-voice-orb-label">
        {processing
          ? "Processing..."
          : confirmation
          ? "Confirm your action below"
          : listening
          ? "Tap to stop listening"
          : !supported
          ? "Use text or Wispr Flow"
          : speaking
          ? "Tap to interrupt and speak"
          : "Tap to speak"}
      </strong>

      <div className="kv-voice-hero-footer">
        <AudioLines size={16} />
        Five supported languages
        <span>·</span>
        <Sparkles size={15} />
        Intelligent commands
      </div>
    </section>
  );
}