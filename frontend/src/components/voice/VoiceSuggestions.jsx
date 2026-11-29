import {
  ReceiptText,
  TrendingUp,
  Package,
  BookOpen,
  Wallet,
  Users,
  ArrowUpRight,
} from "lucide-react";

const COMMANDS = {
  ENGLISH: [
    "Create a bill",
    "How much did I sell today?",
    "Show low stock products",
    "Show pending payments",
    "What is my profit today?",
    "How many customers came today?",
  ],

  HINDI: [
    "बिल बनाओ",
    "आज कितनी बिक्री हुई?",
    "कम स्टॉक वाले उत्पाद दिखाओ",
    "बकाया भुगतान दिखाओ",
    "आज कितना मुनाफा हुआ?",
    "आज कितने ग्राहक आए?",
  ],

  TELUGU: [
    "బిల్లు తయారు చేయి",
    "ఈరోజు ఎంత అమ్మకం జరిగింది?",
    "తక్కువ స్టాక్ ఉన్న వస్తువులు చూపించు",
    "బాకీ డబ్బులు చూపించు",
    "ఈరోజు ఎంత లాభం వచ్చింది?",
    "ఈరోజు ఎంత మంది కస్టమర్లు వచ్చారు?",
  ],

  KANNADA: [
    "ಬಿಲ್ ತಯಾರಿಸು",
    "ಇಂದು ಎಷ್ಟು ಮಾರಾಟವಾಗಿದೆ?",
    "ಕಡಿಮೆ ಸ್ಟಾಕ್ ಇರುವ ಉತ್ಪನ್ನಗಳನ್ನು ತೋರಿಸು",
    "ಬಾಕಿ ಪಾವತಿಗಳನ್ನು ತೋರಿಸು",
    "ಇಂದು ಎಷ್ಟು ಲಾಭವಾಗಿದೆ?",
    "ಇಂದು ಎಷ್ಟು ಗ್ರಾಹಕರು ಬಂದರು?",
  ],

  TAMIL: [
    "பில் உருவாக்கு",
    "இன்று எவ்வளவு விற்பனை?",
    "குறைந்த இருப்பு பொருட்களை காட்டு",
    "நிலுவை பணத்தை காட்டு",
    "இன்று எவ்வளவு லாபம்?",
    "இன்று எத்தனை வாடிக்கையாளர்கள் வந்தனர்?",
  ],
};

const ICONS = [
  ReceiptText,
  TrendingUp,
  Package,
  BookOpen,
  Wallet,
  Users,
];

const TITLES = [
  "Create a bill",
  "Daily sales",
  "Low stock",
  "Pending payments",
  "Daily profit",
  "Customers served",
];

export default function VoiceSuggestions({
  language = "ENGLISH",
  onSelect,
  disabled = false,
}) {
  const commands =
    COMMANDS[language] || COMMANDS.ENGLISH;

  return (
    <section className="kv-voice-panel">
      <div className="kv-voice-panel-heading">
        <div>
          <h2>Try asking</h2>
          <p>Explore common business commands.</p>
        </div>
      </div>

      <div className="kv-voice-suggestion-grid">
        {commands.map((command, index) => {
          const Icon = ICONS[index];

          return (
            <button
              key={index}
              type="button"
              className="kv-voice-suggestion"
              disabled={disabled}
              onClick={() => onSelect(command)}
            >
              <div className="kv-voice-suggestion-top">
                <span className="kv-voice-suggestion-icon">
                  <Icon size={21} />
                </span>

                <ArrowUpRight size={16} />
              </div>

              <strong>{TITLES[index]}</strong>

              <span>{command}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}