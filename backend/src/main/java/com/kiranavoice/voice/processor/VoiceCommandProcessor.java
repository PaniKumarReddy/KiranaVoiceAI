package com.kiranavoice.voice.processor;

import com.kiranavoice.dto.request.*;
import com.kiranavoice.dto.response.*;

import com.kiranavoice.enums.*;
import com.kiranavoice.exception.*;

import com.kiranavoice.service.*;
import com.kiranavoice.voice.parser.ParsedVoiceCommand;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class VoiceCommandProcessor {

    private final CustomerService customerService;

    private final ProductService productService;

    private final ProductAliasService productAliasService;

    private final BillingService billingService;

    private final PaymentService paymentService;

    private final KhataService khataService;

    private final InventoryService inventoryService;

    private final ExpenseService expenseService;

    private final DashboardService dashboardService;

    private final ReportService reportService;

    private final VoiceResponseGenerator responses;

    // PREPARE COMMAND

    public String prepareCommand(
            Long shopId,
            ParsedVoiceCommand command
    ) {

        Language language = command.getLanguage();

        if (command.isClarificationRequired()) {

            return command.getClarificationMessage();
        }

        return switch (command.getIntent()) {

            case ADD_CUSTOMER ->

                    "Create customer: "
                            + command.getCustomerName();

            case CREATE_BILL -> {

                if (command.getCustomerId() != null) {

                    CustomerResponse customer =
                            customerService.getCustomerById(
                                    shopId,
                                    command.getCustomerId()
                            );

                    command.setCustomerName(
                            customer.getName()
                    );

                } else if (
                        command.getCustomerName() != null
                ) {

                    CustomerResponse customer =
                            resolveCustomer(
                                    shopId,
                                    command.getCustomerName()
                            );

                    command.setCustomerId(
                            customer.getId()
                    );

                    command.setCustomerName(
                            customer.getName()
                    );
                }

                yield "Create bill for "
                        + (
                        command.getCustomerName() == null
                                ? "walk-in customer"
                                : command.getCustomerName()
                );
            }

            case ADD_ITEM -> {

                requireDraftBill(shopId, command);

                List<String> descriptions =
                        new ArrayList<>();

                BigDecimal total = BigDecimal.ZERO;

                for (
                        ParsedVoiceCommand.ParsedItem item
                        : command.getItems()
                ) {

                    ProductResponse product =
                            resolveProduct(
                                    shopId,
                                    item.getProductName(),
                                    language
                            );

                    validateUnit(
                            item.getUnit(),
                            product.getUnit()
                    );

                    item.setProductId(product.getId());

                    item.setProductName(product.getName());

                    item.setUnit(product.getUnit());

                    BigDecimal amount =
                            product.getSellingPrice()
                                    .multiply(
                                            item.getQuantity()
                                    );

                    total = total.add(amount);

                    descriptions.add(
                            item.getQuantity()
                                    + " "
                                    + product.getUnit()
                                    + " "
                                    + product.getName()
                    );
                }

                yield "Add "
                        + String.join(", ", descriptions)
                        + ". Estimated total: ₹"
                        + total;
            }

            case REMOVE_ITEM, UPDATE_QUANTITY -> {

                BillResponse bill =
                        requireDraftBill(shopId, command);

                BillItemResponse item =
                        resolveBillItem(
                                shopId,
                                bill,
                                command.getProductName(),
                                language
                        );

                command.setProductId(
                        item.getProductId()
                );

                command.setProductName(
                        item.getProductName()
                );

                if (command.getIntent()
                        == VoiceIntent.UPDATE_QUANTITY) {

                    validateUnit(
                            command.getUnit(),
                            item.getUnit()
                    );

                    yield "Change "
                            + item.getProductName()
                            + " quantity to "
                            + command.getQuantity()
                            + " "
                            + item.getUnit();
                }

                yield "Remove "
                        + item.getProductName()
                        + " from the bill";
            }

            case APPLY_DISCOUNT -> {

                requireDraftBill(shopId, command);

                yield "Apply ₹"
                        + command.getDiscount()
                        + " discount";
            }

            case ADD_STOCK -> {

                ProductResponse product =
                        resolveProduct(
                                shopId,
                                command.getProductName(),
                                language
                        );

                validateUnit(
                        command.getUnit(),
                        product.getUnit()
                );

                command.setProductId(product.getId());

                command.setProductName(product.getName());

                command.setUnit(product.getUnit());

                yield "Add "
                        + command.getQuantity()
                        + " "
                        + product.getUnit()
                        + " "
                        + product.getName()
                        + " to stock";
            }

            case ADD_EXPENSE ->

                    "Record expense of ₹"
                            + command.getAmount()
                            + " for "
                            + command.getExpenseTitle();

            case RECORD_PAYMENT -> {

                requireBill(shopId, command);

                validatePaymentMethod(
                        command.getPaymentMethod()
                );

                yield "Record payment of ₹"
                        + command.getAmount()
                        + " using "
                        + command.getPaymentMethod();
            }

            case COLLECT_PENDING_PAYMENT -> {

                validatePaymentMethod(
                        command.getPaymentMethod()
                );

                CustomerResponse customer =
                        getCommandCustomer(
                                shopId,
                                command
                        );

                command.setCustomerId(customer.getId());

                command.setCustomerName(customer.getName());

                yield "Collect ₹"
                        + command.getAmount()
                        + " from "
                        + customer.getName()
                        + " using "
                        + command.getPaymentMethod();
            }

            default -> "";
        };
    }

    // EXECUTE COMMAND

    public VoiceCommandResponse executeCommand(
            Long shopId,
            String sessionId,
            String requestId,
            ParsedVoiceCommand command
    ) {

        Language language =
                command.getLanguage();

        LocalDate date =
                command.getDate() == null
                        ? LocalDate.now()
                        : command.getDate();

        VoiceCommandResponse.VoiceCommandResponseBuilder result =
                VoiceCommandResponse.builder()
                        .success(true)
                        .requestId(requestId)
                        .sessionId(sessionId)
                        .transcript(
                                command.getOriginalTranscript()
                        )
                        .language(language)
                        .intent(command.getIntent())
                        .confidenceScore(
                                command.getConfidenceScore()
                        )
                        .transactionId(
                                command.getTransactionId()
                        )
                        .customerId(
                                command.getCustomerId()
                        )
                        .extractedData(
                                command.getExtractedData()
                        )
                        .confirmationRequired(false)
                        .clarificationRequired(false)
                        .actionCompleted(true);

        String message;

        switch (command.getIntent()) {

            // GREETING

            case GREETING -> {

                message = responses.greeting(language);
            }

            // HELP

            case HELP -> {

                result.suggestions(
                        supportedCommands(language)
                );

                message = responses.translate(
                        language,
                        "Here are some commands you can use.",
                        "आप इन आदेशों का उपयोग कर सकते हैं।",
                        "మీరు ఈ ఆదేశాలను ఉపయోగించవచ్చు.",
                        "ನೀವು ಈ ಆದೇಶಗಳನ್ನು ಬಳಸಬಹುದು.",
                        "இந்த கட்டளைகளைப் பயன்படுத்தலாம்."
                );
            }

            // CREATE CUSTOMER

            case ADD_CUSTOMER -> {

                CustomerRequest request =
                        new CustomerRequest();

                request.setName(
                        command.getCustomerName()
                );

                request.setPhoneNumber(
                        command.getCustomerPhoneNumber()
                );

                CustomerResponse customer =
                        customerService.createCustomer(
                                shopId,
                                request
                        );

                result.customer(customer);

                result.customerId(customer.getId());

                message = responses.success(language)
                        + " "
                        + customer.getName();
            }

            // CREATE BILL

            case CREATE_BILL -> {

                BillRequest request =
                        new BillRequest();

                request.setRequestId(requestId);

                request.setCustomerId(
                        command.getCustomerId()
                );

                request.setTransactionDate(date);

                request.setVoiceGenerated(true);

                request.setVoiceTranscript(
                        command.getOriginalTranscript()
                );

                BillResponse bill =
                        billingService.createBill(
                                shopId,
                                request
                        );

                result.bill(bill);

                result.transactionId(bill.getId());

                result.customerId(bill.getCustomerId());

                message = responses.success(language)
                        + " "
                        + bill.getInvoiceNumber();
            }

            // ADD BILL ITEMS

            case ADD_ITEM -> {

                requireDraftBill(shopId, command);

                BillResponse bill = null;

                for (
                        ParsedVoiceCommand.ParsedItem item
                        : command.getItems()
                ) {

                    BillItemRequest request =
                            new BillItemRequest();

                    request.setProductId(
                            item.getProductId()
                    );

                    request.setQuantity(
                            item.getQuantity()
                    );

                    bill = billingService.addItem(
                            shopId,
                            command.getTransactionId(),
                            request
                    );
                }

                if (bill == null) {

                    throw new BadRequestException(
                            "No bill items were provided"
                    );
                }

                result.bill(bill);

                message = billMessage(language, bill);
            }

            // REMOVE BILL ITEM

            case REMOVE_ITEM -> {

                BillResponse bill =
                        requireDraftBill(shopId, command);

                BillItemResponse item =
                        findBillItemByProductId(
                                bill,
                                command.getProductId()
                        );

                BillResponse updated =
                        billingService.removeItem(
                                shopId,
                                bill.getId(),
                                item.getId()
                        );

                result.bill(updated);

                message = billMessage(
                        language,
                        updated
                );
            }

            // UPDATE BILL ITEM QUANTITY

            case UPDATE_QUANTITY -> {

                BillResponse bill =
                        requireDraftBill(shopId, command);

                BillItemResponse item =
                        findBillItemByProductId(
                                bill,
                                command.getProductId()
                        );

                BillResponse updated =
                        billingService.updateItemQuantity(
                                shopId,
                                bill.getId(),
                                item.getId(),
                                command.getQuantity()
                        );

                result.bill(updated);

                message = billMessage(
                        language,
                        updated
                );
            }

            // APPLY DISCOUNT

            case APPLY_DISCOUNT -> {

                BillResponse bill =
                        requireDraftBill(shopId, command);

                BillResponse updated =
                        billingService.applyDiscount(
                                shopId,
                                bill.getId(),
                                command.getDiscount()
                        );

                result.bill(updated);

                message = billMessage(
                        language,
                        updated
                );
            }

            // VIEW BILL

            case VIEW_BILL -> {

                BillResponse bill =
                        requireBill(shopId, command);

                result.bill(bill);

                message = billMessage(language, bill);
            }

            // RECORD PAYMENT

            case RECORD_PAYMENT -> {

                BillResponse bill =
                        requireBill(shopId, command);

                validatePaymentMethod(
                        command.getPaymentMethod()
                );

                if (
                        bill.getTransactionStatus()
                                == TransactionStatus.DRAFT

                                || bill.getTransactionStatus()
                                == TransactionStatus.PENDING_CONFIRMATION
                ) {

                    BillConfirmationRequest request =
                            new BillConfirmationRequest();

                    request.setRequestId(requestId);

                    request.setTransactionId(
                            bill.getId()
                    );

                    request.setPaidAmount(
                            command.getAmount()
                    );

                    request.setPaymentMethod(
                            command.getPaymentMethod()
                    );

                    BillResponse confirmed =
                            billingService.confirmBill(
                                    shopId,
                                    request
                            );

                    result.bill(confirmed);

                    message = billMessage(
                            language,
                            confirmed
                    );

                } else {

                    PaymentRequest request =
                            new PaymentRequest();

                    request.setRequestId(requestId);

                    request.setTransactionId(
                            bill.getId()
                    );

                    request.setAmount(
                            command.getAmount()
                    );

                    request.setPaymentMethod(
                            command.getPaymentMethod()
                    );

                    PaymentResponse payment =
                            paymentService.recordPayment(
                                    shopId,
                                    request
                            );

                    result.payment(payment);

                    BillResponse updated =
                            billingService.getBillById(
                                    shopId,
                                    bill.getId()
                            );

                    result.bill(updated);

                    message = billMessage(
                            language,
                            updated
                    );
                }
            }

            // COLLECT KHATA PAYMENT

            case COLLECT_PENDING_PAYMENT -> {

                KhataPaymentRequest request =
                        new KhataPaymentRequest();

                request.setRequestId(requestId);

                request.setCustomerId(
                        command.getCustomerId()
                );

                request.setAmount(
                        command.getAmount()
                );

                request.setPaymentMethod(
                        command.getPaymentMethod()
                );

                PaymentResponse payment =
                        khataService.collectPendingPayment(
                                shopId,
                                request
                        );

                result.payment(payment);

                KhataResponse khata =
                        khataService.getCustomerKhata(
                                shopId,
                                command.getCustomerId()
                        );

                result.khata(khata);

                message = responses.success(language)
                        + " "
                        + responses.pendingBalance(
                        language,
                        khata.getPendingBalance()
                );
            }

            // ADD INVENTORY STOCK

            case ADD_STOCK -> {

                StockUpdateRequest request =
                        new StockUpdateRequest();

                request.setProductId(
                        command.getProductId()
                );

                request.setQuantity(
                        command.getQuantity()
                );

                request.setMovementType(
                        InventoryMovementType.PURCHASE
                );

                request.setVoiceGenerated(true);

                request.setReason(
                        "Voice-based stock purchase"
                );

                request.setReferenceNumber(
                        requestId
                );

                InventoryMovementResponse movement =
                        inventoryService.updateStock(
                                shopId,
                                request
                        );

                result.inventoryMovement(movement);

                message = responses.stock(
                        language,
                        movement.getProductName(),
                        movement.getUpdatedStock(),
                        movement.getUnit()
                );
            }

            // CHECK STOCK

            case CHECK_STOCK -> {

                ProductResponse product =
                        resolveProduct(
                                shopId,
                                command.getProductName(),
                                language
                        );

                result.product(product);

                message = responses.stock(
                        language,
                        product.getName(),
                        product.getStockQuantity(),
                        product.getUnit()
                );
            }

            // CHECK PRODUCT PRICE

            case CHECK_PRODUCT_PRICE -> {

                ProductResponse product =
                        resolveProduct(
                                shopId,
                                command.getProductName(),
                                language
                        );

                result.product(product);

                message = responses.price(
                        language,
                        product.getName(),
                        product.getSellingPrice()
                );
            }

            // SEARCH PRODUCT

            case SEARCH_PRODUCT -> {

                ProductResponse product =
                        resolveProduct(
                                shopId,
                                command.getProductName(),
                                language
                        );

                result.product(product);

                message = responses.price(
                        language,
                        product.getName(),
                        product.getSellingPrice()
                );
            }

            // SEARCH CUSTOMER

            case SEARCH_CUSTOMER -> {

                CustomerResponse customer =
                        getCommandCustomer(
                                shopId,
                                command
                        );

                result.customer(customer);

                result.customerId(customer.getId());

                message = customer.getName()
                        + ". "
                        + responses.pendingBalance(
                        language,
                        customer.getPendingBalance()
                );
            }

            // LOW STOCK PRODUCTS

            case CHECK_LOW_STOCK -> {

                List<ProductResponse> products =
                        productService.getLowStockProducts(
                                shopId
                        );

                Map<String, Object> data =
                        new LinkedHashMap<>();

                data.put("products", products);

                result.extractedData(data);

                message = products.isEmpty()

                        ? responses.translate(
                        language,
                        "No low stock products.",
                        "कोई कम स्टॉक वाला उत्पाद नहीं है।",
                        "తక్కువ స్టాక్ ఉన్న ఉత్పత్తులు లేవు.",
                        "ಕಡಿಮೆ ಸ್ಟಾಕ್ ಇರುವ ಉತ್ಪನ್ನಗಳಿಲ್ಲ.",
                        "குறைந்த இருப்புள்ள பொருட்கள் இல்லை."
                )

                        : products.stream()
                        .map(product ->
                                responses.stock(
                                        language,
                                        product.getName(),
                                        product.getStockQuantity(),
                                        product.getUnit()
                                )
                        )
                        .collect(
                                Collectors.joining(". ")
                        );
            }

            // RECORD EXPENSE

            case ADD_EXPENSE -> {

                ExpenseRequest request =
                        new ExpenseRequest();

                request.setRequestId(requestId);

                request.setTitle(
                        command.getExpenseTitle()
                );

                request.setCategory(
                        command.getExpenseCategory()
                );

                request.setAmount(
                        command.getAmount()
                );

                request.setPaymentMethod(
                        command.getPaymentMethod()
                );

                request.setExpenseDate(date);

                request.setVoiceGenerated(true);

                ExpenseResponse expense =
                        expenseService.createExpense(
                                shopId,
                                request
                        );

                result.expense(expense);

                message = responses.success(language)
                        + " ₹"
                        + expense.getAmount();
            }

            // VIEW EXPENSES

            case VIEW_EXPENSES -> {

                BigDecimal total =
                        expenseService.getTotalExpensesByDate(
                                shopId,
                                date
                        );

                Map<String, Object> data =
                        new LinkedHashMap<>();

                data.put("totalExpenses", total);

                data.put(
                        "expenses",
                        expenseService.getExpensesByDate(
                                shopId,
                                date
                        )
                );

                result.extractedData(data);

                message = responses.translate(
                        language,
                        "Total expenses: ₹%s",
                        "कुल खर्च: ₹%s",
                        "మొత్తం ఖర్చులు: ₹%s",
                        "ಒಟ್ಟು ಖರ್ಚು: ₹%s",
                        "மொத்த செலவுகள்: ₹%s"
                ).formatted(total);
            }

            // DAILY SALES

            case CHECK_DAILY_SALES -> {

                BigDecimal sales =
                        dashboardService.getDailySales(
                                shopId,
                                date
                        );

                result.extractedData(
                        Map.of(
                                "date", date,
                                "totalSales", sales
                        )
                );

                message = responses.sales(
                        language,
                        sales
                );
            }

            // DAILY PROFIT

            case CHECK_DAILY_PROFIT -> {

                BigDecimal grossProfit =
                        dashboardService.getDailyGrossProfit(
                                shopId,
                                date
                        );

                BigDecimal netProfit =
                        dashboardService.getDailyNetProfit(
                                shopId,
                                date
                        );

                result.extractedData(
                        Map.of(
                                "date", date,
                                "grossProfit", grossProfit,
                                "netProfit", netProfit
                        )
                );

                message = responses.profit(
                        language,
                        grossProfit,
                        netProfit
                );
            }

            // DAILY CUSTOMERS

            case CHECK_TOTAL_CUSTOMERS -> {

                long customers =
                        dashboardService.getDailyCustomersServed(
                                shopId,
                                date
                        );

                result.extractedData(
                        Map.of(
                                "customersServed", customers
                        )
                );

                message = responses.customers(
                        language,
                        customers
                );
            }

            // CUSTOMER PENDING BALANCE

            case CHECK_PENDING_BALANCE -> {

                CustomerResponse customer =
                        getCommandCustomer(
                                shopId,
                                command
                        );

                KhataResponse khata =
                        khataService.getCustomerKhata(
                                shopId,
                                customer.getId()
                        );

                result.khata(khata);

                result.customerId(customer.getId());

                message = customer.getName()
                        + ". "
                        + responses.pendingBalance(
                        language,
                        khata.getPendingBalance()
                );
            }

            // TOTAL PENDING PAYMENTS

            case CHECK_PENDING_PAYMENTS -> {

                BigDecimal pending =
                        khataService.getTotalPendingBalance(
                                shopId
                        );

                result.extractedData(
                        Map.of(
                                "totalOutstandingBalance",
                                pending
                        )
                );

                message = responses.pendingBalance(
                        language,
                        pending
                );
            }

            // BUSINESS REPORTS

            case VIEW_REPORT -> {

                String period =
                        command.getReportPeriod() == null
                                ? "DAILY"
                                : command.getReportPeriod();

                ReportResponse report =
                        switch (period) {

                            case "WEEKLY" ->

                                    reportService.getWeeklyReport(
                                            shopId,
                                            date
                                    );

                            case "MONTHLY" ->

                                    reportService.getMonthlyReport(
                                            shopId,
                                            date.getYear(),
                                            date.getMonthValue()
                                    );

                            default ->

                                    reportService.getDailyReport(
                                            shopId,
                                            date
                                    );
                        };

                result.report(report);

                message = responses.sales(
                        language,
                        report.getTotalSales()
                )
                        + ". "
                        + responses.profit(
                        language,
                        report.getGrossProfit(),
                        report.getNetProfit()
                );
            }

            // UNSUPPORTED COMMAND

            default -> {

                result.success(false);

                result.actionCompleted(false);

                result.clarificationRequired(true);

                message = responses.clarification(
                        language
                );
            }
        }

        return result
                .assistantMessage(message)
                .spokenResponse(message)
                .build();
    }

    // RESOLVE PRODUCT

    private ProductResponse resolveProduct(
            Long shopId,
            String name,
            Language language
    ) {

        if (name == null || name.isBlank()) {

            throw new BadRequestException(
                    "Please specify the product name"
            );
        }

        List<ProductResponse> candidates =
                productAliasService.findProductsBySpokenName(
                        shopId,
                        name,
                        language
                );

        if (candidates.isEmpty()) {

            candidates =
                    productService.searchProducts(
                            shopId,
                            name
                    );
        }

        Map<Long, ProductResponse> unique =
                new LinkedHashMap<>();

        for (ProductResponse product : candidates) {

            if (product.isActive()) {

                unique.put(
                        product.getId(),
                        product
                );
            }
        }

        List<ProductResponse> exact =
                unique.values()
                        .stream()
                        .filter(product ->
                                product.getName()
                                        .equalsIgnoreCase(name)
                        )
                        .toList();

        if (exact.size() == 1) {

            return exact.getFirst();
        }

        if (unique.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Product not found: " + name
            );
        }

        if (unique.size() > 1) {

            throw new BadRequestException(
                    "Multiple products match "
                            + name
                            + ". Please specify the exact product."
            );
        }

        return unique.values()
                .iterator()
                .next();
    }

    // RESOLVE CUSTOMER

    private CustomerResponse resolveCustomer(
            Long shopId,
            String name
    ) {

        if (name == null || name.isBlank()) {

            throw new BadRequestException(
                    "Please specify the customer name"
            );
        }

        List<CustomerResponse> customers =
                customerService.searchCustomers(
                                shopId,
                                name
                        )
                        .stream()
                        .filter(CustomerResponse::isActive)
                        .toList();

        List<CustomerResponse> exact =
                customers.stream()
                        .filter(customer ->
                                customer.getName()
                                        .equalsIgnoreCase(name)
                        )
                        .toList();

        if (exact.size() == 1) {

            return exact.getFirst();
        }

        if (customers.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Customer not found: " + name
            );
        }

        if (customers.size() != 1) {

            throw new BadRequestException(
                    "Multiple customers found. "
                            + "Please select the customer manually."
            );
        }

        return customers.getFirst();
    }

    private CustomerResponse getCommandCustomer(
            Long shopId,
            ParsedVoiceCommand command
    ) {

        if (command.getCustomerId() != null) {

            return customerService.getCustomerById(
                    shopId,
                    command.getCustomerId()
            );
        }

        return resolveCustomer(
                shopId,
                command.getCustomerName()
        );
    }

    // REQUIRE BILL

    private BillResponse requireBill(
            Long shopId,
            ParsedVoiceCommand command
    ) {

        if (command.getTransactionId() == null) {

            throw new BadRequestException(
                    responses.billRequired(
                            command.getLanguage()
                    )
            );
        }

        return billingService.getBillById(
                shopId,
                command.getTransactionId()
        );
    }

    // REQUIRE EDITABLE BILL

    private BillResponse requireDraftBill(
            Long shopId,
            ParsedVoiceCommand command
    ) {

        BillResponse bill =
                requireBill(shopId, command);

        if (
                bill.getTransactionStatus()
                        != TransactionStatus.DRAFT

                        && bill.getTransactionStatus()
                        != TransactionStatus.PENDING_CONFIRMATION
        ) {

            throw new BadRequestException(
                    "Only draft bills can be modified"
            );
        }

        return bill;
    }

    // RESOLVE BILL ITEM

    private BillItemResponse resolveBillItem(
            Long shopId,
            BillResponse bill,
            String productName,
            Language language
    ) {

        ProductResponse product =
                resolveProduct(
                        shopId,
                        productName,
                        language
                );

        return findBillItemByProductId(
                bill,
                product.getId()
        );
    }

    private BillItemResponse findBillItemByProductId(
            BillResponse bill,
            Long productId
    ) {

        List<BillItemResponse> matches =
                bill.getItems()
                        .stream()
                        .filter(item ->
                                Objects.equals(
                                        item.getProductId(),
                                        productId
                                )
                        )
                        .toList();

        if (matches.size() != 1) {

            throw new BadRequestException(
                    "Select the exact bill item manually"
            );
        }

        return matches.getFirst();
    }

    // VALIDATE PRODUCT UNIT

    private void validateUnit(
            ProductUnit requestedUnit,
            ProductUnit productUnit
    ) {

        if (requestedUnit != null
                && requestedUnit != productUnit) {

            throw new BadRequestException(
                    "Product is measured in "
                            + productUnit
                            + ", not "
                            + requestedUnit
            );
        }
    }

    // VALIDATE PAYMENT METHOD

    private void validatePaymentMethod(
            PaymentMethod method
    ) {

        if (method == null
                || method == PaymentMethod.CREDIT
                || method == PaymentMethod.MIXED) {

            throw new BadRequestException(
                    "Specify cash, UPI, card or bank transfer"
            );
        }
    }

    private String billMessage(
            Language language,
            BillResponse bill
    ) {

        return responses.billTotal(
                language,
                bill.getTotalAmount(),
                bill.getPaidAmount(),
                bill.getPendingAmount()
        );
    }

    // SUPPORTED COMMANDS

    public List<String> supportedCommands(
            Language language
    ) {

        if (language == null) {

            language = Language.ENGLISH;
        }

        return switch (language) {

            case HINDI -> List.of(
                    "5 किलो चावल जोड़ो",
                    "आज बिक्री दिखाओ",
                    "आज मुनाफा दिखाओ",
                    "चावल स्टॉक दिखाओ",
                    "हाँ",
                    "नहीं"
            );

            case TELUGU -> List.of(
                    "5 కిలో బియ్యం జోడించు",
                    "ఈరోజు అమ్మకాలు చూపించు",
                    "ఈరోజు లాభం చూపించు",
                    "బియ్యం స్టాక్ చూపించు",
                    "అవును",
                    "కాదు"
            );

            case KANNADA -> List.of(
                    "5 ಕೆಜಿ ಅಕ್ಕಿ ಸೇರಿಸಿ",
                    "ಇಂದು ಮಾರಾಟ ತೋರಿಸಿ",
                    "ಇಂದು ಲಾಭ ತೋರಿಸಿ",
                    "ಅಕ್ಕಿ ಸ್ಟಾಕ್ ತೋರಿಸಿ",
                    "ಹೌದು",
                    "ಇಲ್ಲ"
            );

            case TAMIL -> List.of(
                    "5 கிலோ அரிசி சேர்",
                    "இன்று விற்பனை காட்டு",
                    "இன்று லாபம் காட்டு",
                    "அரிசி ஸ்டாக் காட்டு",
                    "ஆம்",
                    "இல்லை"
            );

            default -> List.of(
                    "Add customer Ramesh",
                    "Create a bill for Ramesh",
                    "Add 5 kg rice and 2 packets Maggi",
                    "Change rice to 10 kg",
                    "Remove Maggi",
                    "Apply 50 rupees discount",
                    "Received 500 rupees cash",
                    "Add 20 packets biscuits to stock",
                    "Add 600 rupees electricity expense",
                    "Show today's sales",
                    "Show today's profit",
                    "Show monthly report",
                    "Yes",
                    "Cancel"
            );
        };
    }
}