package com.kiranavoice.enums;

public enum VoiceIntent {

    // Customer Management
    ADD_CUSTOMER,
    SEARCH_CUSTOMER,

    // Product Management
    ADD_PRODUCT,
    UPDATE_PRODUCT,
    SEARCH_PRODUCT,
    CHECK_PRODUCT_PRICE,

    // Billing
    CREATE_BILL,
    ADD_ITEM,
    REMOVE_ITEM,
    UPDATE_QUANTITY,
    APPLY_DISCOUNT,
    RECORD_PAYMENT,
    VIEW_BILL,

    // Inventory Management
    ADD_STOCK,
    CHECK_STOCK,
    CHECK_LOW_STOCK,

    // Digital Khata
    CHECK_PENDING_BALANCE,
    COLLECT_PENDING_PAYMENT,

    // Expenses
    ADD_EXPENSE,
    VIEW_EXPENSES,

    // Business Reports
    CHECK_DAILY_SALES,
    CHECK_DAILY_PROFIT,
    CHECK_TOTAL_CUSTOMERS,
    CHECK_PENDING_PAYMENTS,
    VIEW_REPORT,

    // Conversation Management
    CONFIRM,
    CANCEL,
    CORRECT,
    GREETING,
    HELP,
    UNKNOWN

}