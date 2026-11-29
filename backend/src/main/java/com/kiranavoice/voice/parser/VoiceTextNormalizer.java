package com.kiranavoice.voice.parser;

import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class VoiceTextNormalizer {

    private static final Map<String, String> WORDS =
            new LinkedHashMap<>();

    static {

        // ENGLISH NUMBER WORDS

        add("zero", "0");
        add("one", "1");
        add("two", "2");
        add("three", "3");
        add("four", "4");
        add("five", "5");
        add("six", "6");
        add("seven", "7");
        add("eight", "8");
        add("nine", "9");
        add("ten", "10");
        add("eleven", "11");
        add("twelve", "12");
        add("fifteen", "15");
        add("twenty", "20");
        add("thirty", "30");
        add("forty", "40");
        add("fifty", "50");
        add("hundred", "100");
        add("thousand", "1000");
        add("half", "0.5");

        // HINDI NUMBERS

        add("एक", "1");
        add("दो", "2");
        add("तीन", "3");
        add("चार", "4");
        add("पांच", "5");
        add("पाँच", "5");
        add("छह", "6");
        add("सात", "7");
        add("आठ", "8");
        add("नौ", "9");
        add("दस", "10");
        add("बीस", "20");
        add("पचास", "50");
        add("सौ", "100");
        add("हजार", "1000");
        add("आधा", "0.5");

        // TELUGU NUMBERS

        add("ఒకటి", "1");
        add("ఒక", "1");
        add("రెండు", "2");
        add("మూడు", "3");
        add("నాలుగు", "4");
        add("ఐదు", "5");
        add("ఆరు", "6");
        add("ఏడు", "7");
        add("ఎనిమిది", "8");
        add("తొమ్మిది", "9");
        add("పది", "10");
        add("ఇరవై", "20");
        add("యాభై", "50");
        add("వంద", "100");
        add("వెయ్యి", "1000");
        add("అర", "0.5");

        // KANNADA NUMBERS

        add("ಒಂದು", "1");
        add("ಎರಡು", "2");
        add("ಮೂರು", "3");
        add("ನಾಲ್ಕು", "4");
        add("ಐದು", "5");
        add("ಆರು", "6");
        add("ಏಳು", "7");
        add("ಎಂಟು", "8");
        add("ಒಂಬತ್ತು", "9");
        add("ಹತ್ತು", "10");
        add("ಇಪ್ಪತ್ತು", "20");
        add("ಐವತ್ತು", "50");
        add("ನೂರು", "100");
        add("ಸಾವಿರ", "1000");
        add("ಅರ್ಧ", "0.5");

        // TAMIL NUMBERS

        add("ஒன்று", "1");
        add("ஒரு", "1");
        add("இரண்டு", "2");
        add("மூன்று", "3");
        add("நான்கு", "4");
        add("ஐந்து", "5");
        add("ஆறு", "6");
        add("ஏழு", "7");
        add("எட்டு", "8");
        add("ஒன்பது", "9");
        add("பத்து", "10");
        add("இருபது", "20");
        add("ஐம்பது", "50");
        add("நூறு", "100");
        add("ஆயிரம்", "1000");
        add("அரை", "0.5");

        // MEASUREMENT UNITS

        add("kilograms", "kg");
        add("kilogram", "kg");
        add("kilos", "kg");
        add("kilo", "kg");
        add("kgs", "kg");

        add("grams", "gram");
        add("gms", "gram");

        add("litres", "litre");
        add("liters", "litre");
        add("liter", "litre");

        add("millilitres", "ml");
        add("milliliters", "ml");

        add("packets", "packet");
        add("pieces", "piece");
        add("boxes", "box");
        add("bottles", "bottle");
        add("bags", "bag");

        add("किलो", "kg");
        add("लीटर", "litre");
        add("पैकेट", "packet");
        add("ग्राम", "gram");

        add("కిలోలు", "kg");
        add("కిలో", "kg");
        add("లీటర్లు", "litre");
        add("లీటర్", "litre");
        add("ప్యాకెట్లు", "packet");
        add("ప్యాకెట్", "packet");

        add("ಕೆಜಿ", "kg");
        add("ಕಿಲೋ", "kg");
        add("ಲೀಟರ್", "litre");
        add("ಪ್ಯಾಕೆಟ್", "packet");

        add("கிலோ", "kg");
        add("லிட்டர்", "litre");
        add("பாக்கெட்", "packet");

        // COMMON ACTION WORDS

        add("जोड़ो", "add");
        add("जोड़ें", "add");
        add("हटाओ", "remove");
        add("बदलें", "update");
        add("बनाओ", "create");
        add("दिखाओ", "show");

        add("జోడించండి", "add");
        add("జోడించు", "add");
        add("తొలగించు", "remove");
        add("మార్చు", "update");
        add("చూపించు", "show");

        add("ಸೇರಿಸಿ", "add");
        add("ತೆಗೆದುಹಾಕಿ", "remove");
        add("ಬದಲಿಸಿ", "update");
        add("ತೋರಿಸಿ", "show");

        add("சேர்க்கவும்", "add");
        add("சேர்", "add");
        add("நீக்கு", "remove");
        add("மாற்று", "update");
        add("காட்டு", "show");

        // BUSINESS WORDS

        add("बिल", "bill");
        add("ग्राहक", "customer");
        add("खर्च", "expense");
        add("बिक्री", "sales");
        add("मुनाफा", "profit");
        add("उधार", "credit");
        add("आज", "today");
        add("स्टॉक", "stock");

        add("బిల్లు", "bill");
        add("కస్టమర్", "customer");
        add("ఖర్చు", "expense");
        add("అమ్మకాలు", "sales");
        add("లాభం", "profit");
        add("బాకీ", "pending");
        add("ఈరోజు", "today");
        add("స్టాక్", "stock");

        add("ಬಿಲ್", "bill");
        add("ಗ್ರಾಹಕ", "customer");
        add("ಖರ್ಚು", "expense");
        add("ಮಾರಾಟ", "sales");
        add("ಲಾಭ", "profit");
        add("ಬಾಕಿ", "pending");
        add("ಇಂದು", "today");
        add("ಸ್ಟಾಕ್", "stock");

        add("பில்", "bill");
        add("வாடிக்கையாளர்", "customer");
        add("செலவு", "expense");
        add("விற்பனை", "sales");
        add("லாபம்", "profit");
        add("பாக்கி", "pending");
        add("இன்று", "today");
        add("ஸ்டாக்", "stock");

        // CURRENCY

        add("rupees", "rs");
        add("rupee", "rs");
        add("रुपये", "rs");
        add("రూపాయలు", "rs");
        add("ರೂಪಾಯಿ", "rs");
        add("ரூபாய்", "rs");

        // PAYMENT METHODS

        add("नकद", "cash");
        add("నగదు", "cash");
        add("ನಗದು", "cash");
        add("ரொக்கம்", "cash");

        // CONFIRMATION

        add("हाँ", "yes");
        add("नहीं", "no");
        add("అవును", "yes");
        add("కాదు", "no");
        add("ಹೌದು", "yes");
        add("ಇಲ್ಲ", "no");
        add("ஆம்", "yes");
        add("இல்லை", "no");

        // CONJUNCTIONS

        add("और", "and");
        add("మరియు", "and");
        add("ಮತ್ತು", "and");
        add("மற்றும்", "and");
    }

    private static void add(
            String original,
            String replacement
    ) {

        WORDS.put(original, replacement);
    }

    public String normalize(String transcript) {

        if (transcript == null
                || transcript.isBlank()) {

            return "";
        }

        String text =
                Normalizer.normalize(
                                transcript,
                                Normalizer.Form.NFC
                        )
                        .toLowerCase(Locale.ROOT)
                        .trim();

        // CONVERT REGIONAL DIGITS

        StringBuilder converted =
                new StringBuilder();

        text.codePoints().forEach(codePoint -> {

            int digit =
                    Character.digit(codePoint, 10);

            if (digit >= 0) {

                converted.append(digit);

            } else {

                converted.appendCodePoint(
                        codePoint
                );
            }
        });

        text = converted.toString();

        // REMOVE THOUSAND SEPARATORS

        text = text.replaceAll(
                "(?<=\\d),(?=\\d{3}\\b)",
                ""
        );

        text = text.replace("₹", " rs ");

        // REPLACE KNOWN WORDS

        for (Map.Entry<String, String> entry :
                WORDS.entrySet()) {

            String regex =
                    "(?<![\\p{L}\\p{M}\\p{N}])"
                            + Pattern.quote(
                            entry.getKey()
                    )
                            + "(?![\\p{L}\\p{M}\\p{N}])";

            text = text.replaceAll(
                    regex,
                    Matcher.quoteReplacement(
                            entry.getValue()
                    )
            );
        }

        // NORMALIZE COMPOUND NUMBERS

        text = normalizeCompoundNumbers(text);

        // SEPARATE NUMBERS AND LETTERS

        text = text.replaceAll(
                "(\\d)(?=\\p{L})",
                "$1 "
        );

        text = text.replaceAll(
                "(\\p{L})(?=\\d)",
                "$1 "
        );

        // REMOVE UNNECESSARY PUNCTUATION

        text = text.replaceAll(
                "[!?;:।]",
                " "
        );

        text = text.replaceAll(
                "\\.(?!\\d)",
                " "
        );

        return text.replaceAll(
                "\\s+",
                " "
        ).trim();
    }

    private String normalizeCompoundNumbers(
            String text
    ) {

        Pattern pattern = Pattern.compile(
                "\\b([1-9])\\s+(1000|100)\\b"
        );

        Matcher matcher =
                pattern.matcher(text);

        StringBuffer result =
                new StringBuffer();

        while (matcher.find()) {

            int first =
                    Integer.parseInt(
                            matcher.group(1)
                    );

            int second =
                    Integer.parseInt(
                            matcher.group(2)
                    );

            matcher.appendReplacement(
                    result,
                    String.valueOf(first * second)
            );
        }

        matcher.appendTail(result);

        return result.toString();
    }
}