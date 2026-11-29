package com.kiranavoice.voice.parser;

import com.kiranavoice.enums.*;
import com.kiranavoice.voice.intent.VoiceIntentDetector;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class VoiceCommandParser {

    private final VoiceTextNormalizer normalizer;

    private final VoiceIntentDetector intentDetector;

    private static final String NUMBER =
            "\\d+(?:\\.\\d+)?";

    private static final String UNITS =
            "kg|gram|litre|ml|packet|piece|"
                    + "box|bottle|bag|dozen";

    private static final Pattern ITEM_PATTERN =
            Pattern.compile(
                    "^(" + NUMBER + ")\\s+"
                            + "(?:(" + UNITS + ")\\s+)?"
                            + "(.+)$"
            );

    // MAIN PARSER

    public ParsedVoiceCommand parse(
            String transcript,
            Language language
    ) {

        String text =
                normalizer.normalize(transcript);

        VoiceIntent intent =
                intentDetector.detectIntent(
                        transcript
                );

        ParsedVoiceCommand command =
                ParsedVoiceCommand.builder()
                        .originalTranscript(transcript)
                        .normalizedTranscript(text)
                        .language(
                                language == null
                                        ? Language.ENGLISH
                                        : language
                        )
                        .intent(intent)
                        .date(extractDate(text))
                        .confidenceScore(
                                intent == VoiceIntent.UNKNOWN
                                        ? 0.0
                                        : 0.8
                        )
                        .build();

        command.setPaymentMethod(
                extractPaymentMethod(text)
        );

        switch (intent) {

            case ADD_ITEM, ADD_STOCK -> {

                command.setItems(
                        extractItems(text)
                );

                if (command.getItems().isEmpty()) {

                    requireClarification(
                            command,
                            "Please specify the product "
                                    + "and quantity."
                    );

                } else if (
                        intent == VoiceIntent.ADD_STOCK
                                && command.getItems()
                                .size() != 1
                ) {

                    requireClarification(
                            command,
                            "Please update one stock "
                                    + "product at a time."
                    );

                } else {

                    ParsedVoiceCommand.ParsedItem first =
                            command.getItems().getFirst();

                    command.setProductName(
                            first.getProductName()
                    );

                    command.setQuantity(
                            first.getQuantity()
                    );

                    command.setUnit(
                            first.getUnit()
                    );
                }

                command.setConfirmationRequired(true);
            }

            case ADD_CUSTOMER, CREATE_BILL,
                 SEARCH_CUSTOMER -> {

                command.setCustomerName(
                        extractCustomerName(text)
                );

                command.setCustomerPhoneNumber(
                        extractPhoneNumber(text)
                );

                if (intent != VoiceIntent.CREATE_BILL
                        && isBlank(
                        command.getCustomerName()
                )) {

                    requireClarification(
                            command,
                            "Please specify the customer name."
                    );
                }

                command.setConfirmationRequired(
                        intent != VoiceIntent.SEARCH_CUSTOMER
                );
            }

            case REMOVE_ITEM -> {

                command.setProductName(
                        cleanProductName(text)
                );

                if (isBlank(
                        command.getProductName()
                )) {

                    requireClarification(
                            command,
                            "Which product should I remove?"
                    );
                }

                command.setConfirmationRequired(true);
            }

            case UPDATE_QUANTITY -> {

                parseQuantityUpdate(
                        command,
                        text
                );

                command.setConfirmationRequired(true);
            }

            case APPLY_DISCOUNT -> {

                command.setDiscount(
                        extractAmount(text)
                );

                if (text.contains("%")
                        || text.contains("percent")) {

                    requireClarification(
                            command,
                            "Please specify the discount "
                                    + "as a rupee amount."
                    );

                } else if (
                        command.getDiscount() == null
                ) {

                    requireClarification(
                            command,
                            "Please specify the discount amount."
                    );
                }

                command.setConfirmationRequired(true);
            }

            case RECORD_PAYMENT,
                 COLLECT_PENDING_PAYMENT -> {

                command.setAmount(
                        extractAmount(text)
                );

                command.setCustomerName(
                        extractPaymentCustomer(text)
                );

                if (command.getAmount() == null) {

                    requireClarification(
                            command,
                            "How much did the customer pay?"
                    );

                } else if (
                        command.getAmount().signum() <= 0
                ) {

                    requireClarification(
                            command,
                            "Payment amount must be "
                                    + "greater than zero."
                    );

                } else if (
                        command.getPaymentMethod() == null
                ) {

                    requireClarification(
                            command,
                            "Was the payment made using "
                                    + "cash, UPI, card or bank transfer?"
                    );
                }

                command.setConfirmationRequired(true);
            }

            case ADD_EXPENSE -> {

                command.setAmount(
                        extractAmount(text)
                );

                command.setExpenseCategory(
                        extractExpenseCategory(text)
                );

                command.setExpenseTitle(
                        command.getExpenseCategory()
                                .name()
                                .replace("_", " ")
                                + " expense"
                );

                if (command.getAmount() == null
                        || command.getAmount()
                        .signum() <= 0) {

                    requireClarification(
                            command,
                            "Please specify a valid expense amount."
                    );
                }

                command.setConfirmationRequired(true);
            }

            case CHECK_STOCK,
                 CHECK_PRODUCT_PRICE,
                 SEARCH_PRODUCT -> {

                String productName =
                        cleanProductName(text);

                command.setProductName(productName);

                command.setSearchKeyword(productName);

                if (isBlank(productName)) {

                    requireClarification(
                            command,
                            "Which product are you asking about?"
                    );
                }
            }

            case CHECK_PENDING_BALANCE -> {

                command.setCustomerName(
                        extractBalanceCustomer(text)
                );
            }

            case VIEW_REPORT -> {

                command.setReportPeriod(
                        extractReportPeriod(text)
                );
            }

            case ADD_PRODUCT, UPDATE_PRODUCT -> {

                requireClarification(
                        command,
                        "Please use the product management "
                                + "form to provide complete "
                                + "product information."
                );
            }

            case UNKNOWN -> {

                requireClarification(
                        command,
                        "I could not understand the command. "
                                + "Please try again."
                );
            }

            default -> {

                // READ-ONLY COMMANDS AND
                // CONFIRMATION COMMANDS
            }
        }

        populateExtractedData(command);

        return command;
    }

    // EXTRACT MULTIPLE BILL ITEMS

    public List<ParsedVoiceCommand.ParsedItem> extractItems(String text) {

        if (text == null || text.isBlank()) {
            return List.of();
        }

        String cleaned = normalizer.normalize(text)
                .replaceAll(
                        "\\b(add|include|put|restock|purchase|received)\\b",
                        " "
                )
                .replaceAll(
                        "\\b(to|into|in)\\s+(the\\s+)?(stock|inventory|bill)\\b",
                        " "
                )
                .replaceAll("\\b(today|please)\\b", " ")
                .replaceAll("\\s+", " ")
                .trim();

        if (cleaned.isBlank()) {
            return List.of();
        }

        String[] segments = cleaned.split(
                "\\s*,\\s*|\\s+and\\s+|\\s+(?=\\d+(?:\\.\\d+)?\\s+)"
        );

        List<ParsedVoiceCommand.ParsedItem> items =
                new ArrayList<>();

        Pattern suffixUnitPattern = Pattern.compile(
                "^(.+?)\\s+(" + UNITS + ")$"
        );

        for (String segment : segments) {

            segment = segment.trim();

            if (segment.isBlank()) {
                return List.of();
            }

            Matcher matcher = ITEM_PATTERN.matcher(segment);

            if (!matcher.matches()) {
                return List.of();
            }

            BigDecimal quantity =
                    new BigDecimal(matcher.group(1));

            if (quantity.signum() <= 0
                    || quantity.scale() > 3) {

                return List.of();
            }

            ProductUnit unit = parseUnit(matcher.group(2));

            String productName = matcher.group(3)
                    .replaceFirst("^of\\s+", "")
                    .trim();

            // Support quantity + product + unit.
            // Example: 3 Maggi packets

            if (unit == null) {

                Matcher suffixMatcher =
                        suffixUnitPattern.matcher(productName);

                if (suffixMatcher.matches()) {

                    productName =
                            suffixMatcher.group(1).trim();

                    unit = parseUnit(
                            suffixMatcher.group(2)
                    );
                }
            }

            if (productName.isBlank()) {
                return List.of();
            }

            items.add(
                    ParsedVoiceCommand.ParsedItem.builder()
                            .productName(productName)
                            .quantity(quantity)
                            .unit(unit)
                            .build()
            );
        }

        return items;
    }

    // EXTRACT CUSTOMER NAME

    private String extractCustomerName(
            String text
    ) {

        Pattern pattern = Pattern.compile(
                "\\b(?:customer\\s+(?:named\\s+)?|"
                        + "bill\\s+for\\s+|"
                        + "invoice\\s+for\\s+)"

                        + "(.+)$"
        );

        Matcher matcher =
                pattern.matcher(text);

        if (!matcher.find()) {

            return null;
        }

        String name =
                matcher.group(1);

        name = name.replaceAll(
                "\\b(?:phone|mobile|number)\\b.*$",
                ""
        );

        name = name.replaceAll(
                "\\b[6-9]\\d{9}\\b",
                ""
        );

        name = name.replaceAll(
                "\\b(today|please)\\b",
                ""
        );

        return emptyToNull(name);
    }

    // EXTRACT PHONE NUMBER

    private String extractPhoneNumber(
            String text
    ) {

        Matcher matcher =
                Pattern.compile(
                        "\\b[6-9]\\d{9}\\b"
                ).matcher(text);

        return matcher.find()
                ? matcher.group()
                : null;
    }

    // EXTRACT PAYMENT CUSTOMER

    private String extractPaymentCustomer(
            String text
    ) {

        Matcher matcher =
                Pattern.compile(
                        "^(.+?)\\s+paid\\b"
                ).matcher(text);

        if (matcher.find()) {

            return emptyToNull(
                    matcher.group(1)
            );
        }

        matcher = Pattern.compile(
                "\\bfrom\\s+(.+?)(?:\\s+"
                        + "(?:using|via|by|cash|upi|card)"
                        + "|$)"
        ).matcher(text);

        if (matcher.find()) {

            return emptyToNull(
                    matcher.group(1)
            );
        }

        return null;
    }

    // EXTRACT BALANCE CUSTOMER

    private String extractBalanceCustomer(
            String text
    ) {

        Matcher matcher =
                Pattern.compile(
                        "\\b(?:for|of|customer)\\s+(.+)$"
                ).matcher(text);

        return matcher.find()
                ? emptyToNull(matcher.group(1))
                : null;
    }

    // EXTRACT MONEY AMOUNT

    private BigDecimal extractAmount(
            String text
    ) {

        Matcher matcher =
                Pattern.compile(
                        "\\brs\\s*(" + NUMBER + ")"
                ).matcher(text);

        if (matcher.find()) {

            return new BigDecimal(
                    matcher.group(1)
            );
        }

        matcher = Pattern.compile(
                "\\b(" + NUMBER + ")\\s*rs\\b"
        ).matcher(text);

        if (matcher.find()) {

            return new BigDecimal(
                    matcher.group(1)
            );
        }

        // ACCEPT A SINGLE UNAMBIGUOUS NUMBER

        matcher = Pattern.compile(
                "\\b" + NUMBER + "\\b"
        ).matcher(text);

        List<BigDecimal> numbers =
                new ArrayList<>();

        while (matcher.find()) {

            numbers.add(
                    new BigDecimal(
                            matcher.group()
                    )
            );
        }

        return numbers.size() == 1
                ? numbers.getFirst()
                : null;
    }

    // EXTRACT PAYMENT METHOD

    private PaymentMethod extractPaymentMethod(
            String text
    ) {

        if (containsWord(text, "upi")
                || containsWord(text, "gpay")
                || containsWord(text, "phonepe")
                || containsWord(text, "paytm")) {

            return PaymentMethod.UPI;
        }

        if (containsWord(text, "cash")) {

            return PaymentMethod.CASH;
        }

        if (containsWord(text, "card")) {

            return PaymentMethod.CARD;
        }

        if (text.contains("bank transfer")) {

            return PaymentMethod.BANK_TRANSFER;
        }

        if (containsWord(text, "credit")) {

            return PaymentMethod.CREDIT;
        }

        return null;
    }

    // EXTRACT EXPENSE CATEGORY

    private ExpenseCategory extractExpenseCategory(
            String text
    ) {

        if (text.contains("electricity")
                || text.contains("power bill")) {

            return ExpenseCategory.ELECTRICITY;
        }

        if (containsWord(text, "rent")) {

            return ExpenseCategory.RENT;
        }

        if (text.contains("salary")
                || text.contains("wages")) {

            return ExpenseCategory.SALARY;
        }

        if (text.contains("transport")
                || text.contains("delivery")
                || text.contains("fuel")) {

            return ExpenseCategory.TRANSPORT;
        }

        if (text.contains("water")) {

            return ExpenseCategory.WATER;
        }

        if (text.contains("internet")
                || text.contains("wifi")) {

            return ExpenseCategory.INTERNET;
        }

        if (text.contains("maintenance")
                || text.contains("repair")) {

            return ExpenseCategory.MAINTENANCE;
        }

        if (text.contains("packaging")) {

            return ExpenseCategory.PACKAGING;
        }

        if (text.contains("marketing")
                || text.contains("advertising")) {

            return ExpenseCategory.MARKETING;
        }

        return ExpenseCategory.OTHER;
    }

    // EXTRACT DATE

    private LocalDate extractDate(
            String text
    ) {

        if (containsWord(text, "yesterday")) {

            return LocalDate.now()
                    .minusDays(1);
        }

        if (containsWord(text, "tomorrow")) {

            return LocalDate.now()
                    .plusDays(1);
        }

        return LocalDate.now();
    }

    // EXTRACT REPORT PERIOD

    private String extractReportPeriod(
            String text
    ) {

        if (text.contains("week")
                || text.contains("weekly")) {

            return "WEEKLY";
        }

        if (text.contains("month")
                || text.contains("monthly")) {

            return "MONTHLY";
        }

        return "DAILY";
    }

    // PARSE QUANTITY UPDATE

    private void parseQuantityUpdate(
            ParsedVoiceCommand command,
            String text
    ) {

        Pattern pattern =
                Pattern.compile(
                        "\\b(?:update|change|set)\\s+"
                                + "(.+?)\\s+to\\s+"
                                + "(" + NUMBER + ")"
                                + "(?:\\s+("
                                + UNITS + "))?"
                                + "\\s*$"
                );

        Matcher matcher =
                pattern.matcher(text);

        if (!matcher.find()) {

            requireClarification(
                    command,
                    "Please say, for example, "
                            + "change rice to 10 kg."
            );

            return;
        }

        command.setProductName(
                cleanProductName(
                        matcher.group(1)
                )
        );

        command.setQuantity(
                new BigDecimal(
                        matcher.group(2)
                )
        );

        command.setUnit(
                parseUnit(
                        matcher.group(3)
                )
        );

        if (command.getQuantity().signum() <= 0
                || isBlank(
                command.getProductName()
        )) {

            requireClarification(
                    command,
                    "Please specify a valid product "
                            + "and quantity."
            );
        }
    }

    // CONVERT UNIT TO ENUM

    private ProductUnit parseUnit(
            String value
    ) {

        if (value == null) {

            return null;
        }

        try {

            return ProductUnit.valueOf(
                    value.toUpperCase(
                            Locale.ROOT
                    )
            );

        } catch (IllegalArgumentException ex) {

            return null;
        }
    }

    // CLEAN PRODUCT NAME

    private String cleanProductName(
            String text
    ) {

        String cleaned =
                text.replaceAll(
                        "\\b(remove|delete|item|"
                                + "check|show|find|search|"
                                + "product|price|stock|"
                                + "quantity|how|much|many|"
                                + "what|is|the|of|for|"
                                + "from|bill|available|"
                                + "selling|purchase|"
                                + "please|today)\\b",
                        " "
                );

        return emptyToNull(cleaned);
    }

    // CLARIFICATION

    private void requireClarification(
            ParsedVoiceCommand command,
            String message
    ) {

        command.setClarificationRequired(true);

        command.setClarificationMessage(message);

        command.setConfidenceScore(0.4);
    }

    // BUILD STRUCTURED DATA

    private void populateExtractedData(
            ParsedVoiceCommand command
    ) {

        Map<String, Object> data =
                new LinkedHashMap<>();

        data.put(
                "intent",
                command.getIntent().name()
        );

        putIfPresent(
                data,
                "customerName",
                command.getCustomerName()
        );

        putIfPresent(
                data,
                "customerPhoneNumber",
                command.getCustomerPhoneNumber()
        );

        putIfPresent(
                data,
                "productName",
                command.getProductName()
        );

        putIfPresent(
                data,
                "quantity",
                command.getQuantity()
        );

        putIfPresent(
                data,
                "unit",
                command.getUnit()
        );

        putIfPresent(
                data,
                "amount",
                command.getAmount()
        );

        putIfPresent(
                data,
                "discount",
                command.getDiscount()
        );

        putIfPresent(
                data,
                "paymentMethod",
                command.getPaymentMethod()
        );

        putIfPresent(
                data,
                "expenseCategory",
                command.getExpenseCategory()
        );

        putIfPresent(
                data,
                "reportPeriod",
                command.getReportPeriod()
        );

        putIfPresent(
                data,
                "date",
                command.getDate()
        );

        if (!command.getItems().isEmpty()) {

            data.put(
                    "items",
                    command.getItems()
            );
        }

        command.setExtractedData(data);
    }

    private void putIfPresent(
            Map<String, Object> data,
            String key,
            Object value
    ) {

        if (value != null) {

            data.put(key, value);
        }
    }

    private boolean containsWord(
            String text,
            String word
    ) {

        return Pattern.compile(
                "\\b" + Pattern.quote(word) + "\\b"
        ).matcher(text).find();
    }

    private boolean isBlank(String value) {

        return value == null
                || value.isBlank();
    }

    private String emptyToNull(String value) {

        if (value == null) {

            return null;
        }

        String cleaned =
                value.replaceAll(
                        "\\s+",
                        " "
                ).trim();

        return cleaned.isEmpty()
                ? null
                : cleaned;
    }
}