package com.kiranavoice.voice.intent;

import com.kiranavoice.enums.VoiceIntent;
import com.kiranavoice.voice.parser.VoiceTextNormalizer;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class VoiceIntentDetector {

    private final VoiceTextNormalizer normalizer;

    public VoiceIntent detectIntent(
            String transcript
    ) {

        String text =
                normalizer.normalize(transcript);

        if (text.isBlank()) {

            return VoiceIntent.UNKNOWN;
        }

        // CONFIRMATION

        if (text.matches(
                "yes|confirm|okay|ok|proceed|"
                        + "correct|yes confirm|sure"
        )) {

            return VoiceIntent.CONFIRM;
        }

        // CANCELLATION

        if (text.matches(
                "no|cancel|stop|abort|"
                        + "do not confirm|don't confirm"
        )) {

            return VoiceIntent.CANCEL;
        }

        // CORRECTION

        if (hasAny(
                text,
                "correction",
                "wrong",
                "mistake",
                "not correct"
        )) {

            return VoiceIntent.CORRECT;
        }

        // GREETING

        // GREETING

        if (text.matches(
                "(?:hi|hello|hey|namaste|namaskar|"
                        + "నమస్తే|ನಮಸ್ಕಾರ|வணக்கம்)"
                        + "(?:[\\s,.!]+"
                        + "(?:hi|hello|hey|namaste|namaskar|"
                        + "నమస్తే|ನಮಸ್ಕಾರ|வணக்கம்))*"
                        + "[\\s,.!]*"
        )) {

            return VoiceIntent.GREETING;
        }

        // HELP

        if (hasAny(
                text,
                "help",
                "supported commands",
                "what can you do"
        )) {

            return VoiceIntent.HELP;
        }

        // EXPENSES

        if (hasAny(
                text,
                "expense",
                "expenses",
                "expenditure"
        )) {

            if (hasAny(
                    text,
                    "add",
                    "record",
                    "create",
                    "spent",
                    "paid"
            )) {

                return VoiceIntent.ADD_EXPENSE;
            }

            return VoiceIntent.VIEW_EXPENSES;
        }

        // PENDING PAYMENT COLLECTION

        if (hasAny(
                text,
                "khata",
                "pending",
                "due",
                "credit",
                "outstanding"
        ) && hasAny(
                text,
                "collect",
                "received",
                "paid",
                "repayment"
        )) {

            return VoiceIntent
                    .COLLECT_PENDING_PAYMENT;
        }

        // LOW STOCK

        if (hasAny(
                text,
                "low stock",
                "out of stock",
                "running out"
        )) {

            return VoiceIntent.CHECK_LOW_STOCK;
        }

        // INVENTORY UPDATE

        if (hasAny(
                text,
                "stock",
                "inventory",
                "restock"
        ) && hasAny(
                text,
                "add",
                "purchase",
                "restock",
                "received"
        )) {

            return VoiceIntent.ADD_STOCK;
        }

        // PRODUCT CREATION

        if (hasAny(
                text,
                "new product",
                "create product",
                "register product",
                "add product"
        )) {

            return VoiceIntent.ADD_PRODUCT;
        }

        // PRODUCT UPDATE

        if (hasAny(
                text,
                "update product",
                "change price",
                "update price",
                "change selling price"
        )) {

            return VoiceIntent.UPDATE_PRODUCT;
        }

        // PRODUCT PRICE

        if (hasAny(
                text,
                "price",
                "selling price",
                "purchase price",
                "cost of"
        ) && !hasAny(
                text,
                "add",
                "update",
                "change"
        )) {

            return VoiceIntent
                    .CHECK_PRODUCT_PRICE;
        }

        // STOCK QUERY

        if (hasAny(
                text,
                "stock",
                "available quantity",
                "inventory"
        )) {

            return VoiceIntent.CHECK_STOCK;
        }

        // ADD CUSTOMER

        if (hasAny(
                text,
                "customer"
        ) && hasAny(
                text,
                "add",
                "register",
                "new",
                "create"
        ) && !hasAny(
                text,
                "bill"
        )) {

            return VoiceIntent.ADD_CUSTOMER;
        }

        // TOTAL CUSTOMERS

        if (hasAny(
                text,
                "total customers",
                "how many customers",
                "customers served",
                "customer count"
        )) {

            return VoiceIntent
                    .CHECK_TOTAL_CUSTOMERS;
        }

        // CREATE BILL

        if (hasAny(
                text,
                "bill",
                "invoice",
                "billing"
        ) && hasAny(
                text,
                "create",
                "start",
                "new",
                "generate",
                "make"
        )) {

            return VoiceIntent.CREATE_BILL;
        }

        // DISCOUNT

        if (hasAny(
                text,
                "discount"
        )) {

            return VoiceIntent.APPLY_DISCOUNT;
        }

        // REMOVE BILL ITEM

        if (hasAny(
                text,
                "remove",
                "delete item",
                "take out"
        )) {

            return VoiceIntent.REMOVE_ITEM;
        }

        // UPDATE BILL QUANTITY

        if (hasAny(
                text,
                "quantity",
                "update",
                "change"
        ) && hasAny(
                text,
                "update",
                "change",
                "increase",
                "decrease",
                "set"
        )) {

            return VoiceIntent.UPDATE_QUANTITY;
        }

        // REPORTS

        if (hasAny(
                text,
                "report",
                "weekly sales",
                "monthly sales",
                "weekly profit",
                "monthly profit"
        )) {

            return VoiceIntent.VIEW_REPORT;
        }

        // PROFIT QUERY

        if (hasAny(
                text,
                "profit",
                "earnings",
                "net income"
        )) {

            return VoiceIntent
                    .CHECK_DAILY_PROFIT;
        }

        // SALES QUERY

        if (hasAny(
                text,
                "sales",
                "revenue",
                "sell today",
                "sold today"
        )) {

            return VoiceIntent
                    .CHECK_DAILY_SALES;
        }

        // PENDING BALANCE QUERY

        if (hasAny(
                text,
                "pending",
                "outstanding",
                "credit balance",
                "khata",
                "due amount"
        )) {

            if (hasAny(
                    text,
                    "customer",
                    "balance",
                    "of",
                    "for"
            )) {

                return VoiceIntent
                        .CHECK_PENDING_BALANCE;
            }

            return VoiceIntent
                    .CHECK_PENDING_PAYMENTS;
        }

        // PAYMENT RECORDING

        if (hasAny(
                text,
                "paid",
                "payment",
                "received",
                "collect"
        )) {

            return VoiceIntent.RECORD_PAYMENT;
        }

        // SEARCH CUSTOMER

        if (hasAny(
                text,
                "customer"
        ) && hasAny(
                text,
                "find",
                "search",
                "show"
        )) {

            return VoiceIntent.SEARCH_CUSTOMER;
        }

        // SEARCH PRODUCT

        if (hasAny(
                text,
                "product"
        ) && hasAny(
                text,
                "find",
                "search",
                "show"
        )) {

            return VoiceIntent.SEARCH_PRODUCT;
        }

        // VIEW BILL

        if (hasAny(
                text,
                "bill",
                "invoice"
        ) && hasAny(
                text,
                "show",
                "view",
                "display",
                "total"
        )) {

            return VoiceIntent.VIEW_BILL;
        }

        // ADD ITEMS

        if (hasAny(
                text,
                "add",
                "include",
                "put"
        )) {

            return VoiceIntent.ADD_ITEM;
        }

        // QUANTITY-BASED COMMAND

        if (text.matches(
                "^\\d+(\\.\\d+)?\\s+.+"
        )) {

            return VoiceIntent.ADD_ITEM;
        }

        return VoiceIntent.UNKNOWN;
    }

    private boolean hasAny(
            String text,
            String... keywords
    ) {

        for (String keyword : keywords) {

            String regex =
                    "(?<![\\p{L}\\p{M}\\p{N}])"
                            + Pattern.quote(keyword)
                            + "(?![\\p{L}\\p{M}\\p{N}])";

            if (Pattern.compile(regex)
                    .matcher(text)
                    .find()) {

                return true;
            }
        }

        return false;
    }
}