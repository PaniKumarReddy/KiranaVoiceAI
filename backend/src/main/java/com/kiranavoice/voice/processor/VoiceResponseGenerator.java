package com.kiranavoice.voice.processor;

import com.kiranavoice.enums.Language;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class VoiceResponseGenerator {

    public String greeting(Language language) {

        return translate(
                language,
                "Hello! How can I help you today?",
                "नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूँ?",
                "నమస్కారం! ఈరోజు మీకు ఎలా సహాయం చేయగలను?",
                "ನಮಸ್ಕಾರ! ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
                "வணக்கம்! இன்று உங்களுக்கு எப்படி உதவலாம்?"
        );
    }

    public String confirmation(
            Language language,
            String details
    ) {

        return details + "\n" + translate(
                language,
                "Shall I proceed? Say yes or no.",
                "क्या मैं आगे बढ़ूँ? हाँ या नहीं कहें।",
                "కొనసాగించాలా? అవును లేదా కాదు అని చెప్పండి.",
                "ಮುಂದುವರಿಯಲೇ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.",
                "தொடரலாமா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள்."
        );
    }

    public String success(Language language) {

        return translate(
                language,
                "Operation completed successfully.",
                "कार्य सफलतापूर्वक पूरा हुआ।",
                "పని విజయవంతంగా పూర్తయింది.",
                "ಕಾರ್ಯ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ.",
                "செயல் வெற்றிகரமாக முடிந்தது."
        );
    }

    public String cancelled(Language language) {

        return translate(
                language,
                "Operation cancelled. No changes were made.",
                "कार्य रद्द किया गया। कोई बदलाव नहीं हुआ।",
                "పని రద్దు చేయబడింది. మార్పులు చేయలేదు.",
                "ಕಾರ್ಯ ರದ್ದಾಗಿದೆ. ಯಾವುದೇ ಬದಲಾವಣೆ ಮಾಡಿಲ್ಲ.",
                "செயல் ரத்து செய்யப்பட்டது. மாற்றங்கள் செய்யப்படவில்லை."
        );
    }

    public String noPendingAction(Language language) {

        return translate(
                language,
                "There is no action waiting for confirmation.",
                "पुष्टि के लिए कोई कार्य लंबित नहीं है।",
                "నిర్ధారణ కోసం ఎటువంటి పని పెండింగ్‌లో లేదు.",
                "ದೃಢೀಕರಣಕ್ಕಾಗಿ ಯಾವುದೇ ಕಾರ್ಯ ಬಾಕಿ ಇಲ್ಲ.",
                "உறுதிப்படுத்த எந்த செயலும் நிலுவையில் இல்லை."
        );
    }

    public String clarification(Language language) {

        return translate(
                language,
                "Please provide more details.",
                "कृपया अधिक जानकारी दें।",
                "దయచేసి మరిన్ని వివరాలు ఇవ్వండి.",
                "ದಯವಿಟ್ಟು ಹೆಚ್ಚಿನ ವಿವರಗಳನ್ನು ನೀಡಿ.",
                "மேலும் விவரங்களை வழங்கவும்."
        );
    }

    public String pendingConfirmation(Language language) {

        return translate(
                language,
                "Please confirm or cancel the previous command first.",
                "पहले पिछले आदेश की पुष्टि करें या उसे रद्द करें।",
                "ముందుగా మునుపటి ఆదేశాన్ని నిర్ధారించండి లేదా రద్దు చేయండి.",
                "ಮೊದಲು ಹಿಂದಿನ ಆದೇಶವನ್ನು ದೃಢೀಕರಿಸಿ ಅಥವಾ ರದ್ದುಗೊಳಿಸಿ.",
                "முந்தைய கட்டளையை முதலில் உறுதிப்படுத்தவும் அல்லது ரத்து செய்யவும்."
        );
    }

    public String billRequired(Language language) {

        return translate(
                language,
                "Please create or select a bill first.",
                "कृपया पहले बिल बनाएँ या चुनें।",
                "దయచేసి ముందుగా బిల్లు సృష్టించండి లేదా ఎంచుకోండి.",
                "ದಯವಿಟ್ಟು ಮೊದಲು ಬಿಲ್ ರಚಿಸಿ ಅಥವಾ ಆಯ್ಕೆಮಾಡಿ.",
                "முதலில் ஒரு பில்லை உருவாக்கவும் அல்லது தேர்ந்தெடுக்கவும்."
        );
    }

    public String sales(
            Language language,
            Object amount
    ) {

        return translate(
                language,
                "Total sales: ₹%s",
                "कुल बिक्री: ₹%s",
                "మొత్తం అమ్మకాలు: ₹%s",
                "ಒಟ್ಟು ಮಾರಾಟ: ₹%s",
                "மொத்த விற்பனை: ₹%s"
        ).formatted(amount);
    }

    public String profit(
            Language language,
            Object grossProfit,
            Object netProfit
    ) {

        return translate(
                language,
                "Gross profit: ₹%s. Net profit: ₹%s.",
                "सकल लाभ: ₹%s। शुद्ध लाभ: ₹%s।",
                "స్థూల లాభం: ₹%s. నికర లాభం: ₹%s.",
                "ಒಟ್ಟು ಲಾಭ: ₹%s. ನಿವ್ವಳ ಲಾಭ: ₹%s.",
                "மொத்த லாபம்: ₹%s. நிகர லாபம்: ₹%s."
        ).formatted(grossProfit, netProfit);
    }

    public String pendingBalance(
            Language language,
            Object amount
    ) {

        return translate(
                language,
                "Pending balance: ₹%s",
                "बकाया राशि: ₹%s",
                "బాకీ మొత్తం: ₹%s",
                "ಬಾಕಿ ಮೊತ್ತ: ₹%s",
                "நிலுவைத் தொகை: ₹%s"
        ).formatted(amount);
    }

    public String customers(
            Language language,
            long count
    ) {

        return translate(
                language,
                "Customers served: %s",
                "ग्राहकों की संख्या: %s",
                "కస్టమర్ల సంఖ్య: %s",
                "ಗ್ರಾಹಕರ ಸಂಖ್ಯೆ: %s",
                "வாடிக்கையாளர்களின் எண்ணிக்கை: %s"
        ).formatted(count);
    }

    public String stock(
            Language language,
            String product,
            Object quantity,
            Object unit
    ) {

        return translate(
                language,
                "%s available stock: %s %s",
                "%s उपलब्ध स्टॉक: %s %s",
                "%s అందుబాటులో ఉన్న స్టాక్: %s %s",
                "%s ಲಭ್ಯವಿರುವ ಸ್ಟಾಕ್: %s %s",
                "%s இருப்பு: %s %s"
        ).formatted(product, quantity, unit);
    }

    public String price(
            Language language,
            String product,
            Object amount
    ) {

        return translate(
                language,
                "%s selling price: ₹%s",
                "%s बिक्री मूल्य: ₹%s",
                "%s అమ్మకం ధర: ₹%s",
                "%s ಮಾರಾಟ ಬೆಲೆ: ₹%s",
                "%s விற்பனை விலை: ₹%s"
        ).formatted(product, amount);
    }

    public String billTotal(
            Language language,
            Object total,
            Object paid,
            Object pending
    ) {

        return translate(
                language,
                "Bill total: ₹%s. Paid: ₹%s. Pending: ₹%s.",
                "बिल कुल: ₹%s। भुगतान: ₹%s। बकाया: ₹%s।",
                "బిల్లు మొత్తం: ₹%s. చెల్లించినది: ₹%s. బాకీ: ₹%s.",
                "ಬಿಲ್ ಮೊತ್ತ: ₹%s. ಪಾವತಿ: ₹%s. ಬಾಕಿ: ₹%s.",
                "பில் தொகை: ₹%s. செலுத்தியது: ₹%s. நிலுவை: ₹%s."
        ).formatted(total, paid, pending);
    }

    public String translate(
            Language language,
            String english,
            String hindi,
            String telugu,
            String kannada,
            String tamil
    ) {

        Language selected =
                language == null
                        ? Language.ENGLISH
                        : language;

        return switch (selected) {

            case HINDI -> hindi;

            case TELUGU -> telugu;

            case KANNADA -> kannada;

            case TAMIL -> tamil;

            default -> english;
        };
    }
}