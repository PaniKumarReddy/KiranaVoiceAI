package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.*;
import com.kiranavoice.dto.response.BillResponse;

import com.kiranavoice.entity.*;
import com.kiranavoice.entity.Transaction;

import com.kiranavoice.enums.*;
import com.kiranavoice.exception.*;
import com.kiranavoice.repository.*;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.BillingService;
import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class BillingServiceImpl implements BillingService {

    private final TransactionRepository transactionRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;
    private final KhataEntryRepository khataEntryRepository;
    private final InventoryMovementRepository inventoryMovementRepository;
    private final SecurityUtils securityUtils;

    // CREATE BILL

    @Override
    public BillResponse createBill(
            Long shopId,
            BillRequest request
    ) {

        Shop shop = securityUtils.getAuthorizedShop(shopId);

        String requestId = ValidationUtils.requiredText(
                request.getRequestId(),
                "Request ID"
        );

        Optional<Transaction> existing =
                transactionRepository.findByRequestId(requestId);

        if (existing.isPresent()) {

            Transaction previous = existing.get();

            if (!previous.getShop().getId().equals(shopId)) {

                throw new DuplicateResourceException(
                        "Request ID is already in use"
                );
            }

            return BillingMapper.toBillResponse(previous);
        }

        Transaction bill = new Transaction();

        bill.setShop(shop);
        bill.setRequestId(requestId);
        bill.setInvoiceNumber(generateInvoiceNumber());

        bill.setTransactionDate(
                request.getTransactionDate() == null
                        ? LocalDate.now()
                        : request.getTransactionDate()
        );

        if (bill.getTransactionDate().isAfter(LocalDate.now())) {

            throw new BadRequestException(
                    "Transaction date cannot be in the future"
            );
        }

        bill.setTransactionStatus(TransactionStatus.DRAFT);
        bill.setPaymentStatus(PaymentStatus.UNPAID);

        bill.setSubtotal(BigDecimal.ZERO);
        bill.setDiscount(BigDecimal.ZERO);
        bill.setTotalAmount(BigDecimal.ZERO);
        bill.setPaidAmount(BigDecimal.ZERO);
        bill.setPendingAmount(BigDecimal.ZERO);
        bill.setTotalPurchaseCost(BigDecimal.ZERO);
        bill.setGrossProfit(BigDecimal.ZERO);

        bill.setVoiceGenerated(request.isVoiceGenerated());
        bill.setVoiceTranscript(request.getVoiceTranscript());
        bill.setNotes(request.getNotes());

        if (request.getCustomerId() != null) {

            bill.setCustomer(
                    findActiveCustomer(
                            shopId,
                            request.getCustomerId()
                    )
            );
        }

        if (request.getItems() != null) {

            for (BillItemRequest item : request.getItems()) {

                addProductToBill(
                        bill,
                        shopId,
                        item
                );
            }
        }

        BigDecimal discount = CalculationUtils.zeroIfNull(
                request.getDiscount()
        );

        FinancialUtils.validateMoney(
                discount,
                "Discount"
        );

        bill.setDiscount(discount);

        FinancialUtils.recalculateBill(bill);

        return BillingMapper.toBillResponse(
                transactionRepository.save(bill)
        );
    }

    // GET BILL BY ID

    @Override
    @Transactional(readOnly = true)
    public BillResponse getBillById(
            Long shopId,
            Long transactionId
    ) {

        return BillingMapper.toBillResponse(
                findBill(shopId, transactionId)
        );
    }

    // GET BILL BY INVOICE NUMBER

    @Override
    @Transactional(readOnly = true)
    public BillResponse getBillByInvoiceNumber(
            Long shopId,
            String invoiceNumber
    ) {

        securityUtils.getAuthorizedShop(shopId);

        Transaction bill =
                transactionRepository
                        .findByShopIdAndInvoiceNumber(
                                shopId,
                                invoiceNumber
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found"
                                )
                        );

        return BillingMapper.toBillResponse(bill);
    }

    // GET ALL BILLS

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getAllBills(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapBills(
                transactionRepository
                        .findByShopIdOrderByCreatedAtDesc(
                                shopId
                        )
        );
    }

    // GET BILLS BY DATE

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getBillsByDate(
            Long shopId,
            LocalDate date
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapBills(
                transactionRepository
                        .findByShopIdAndTransactionDate(
                                shopId,
                                date
                        )
        );
    }

    // GET BILLS BETWEEN DATES

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getBillsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        return mapBills(
                transactionRepository
                        .findByShopIdAndTransactionDateBetween(
                                shopId,
                                startDate,
                                endDate
                        )
        );
    }

    // GET CUSTOMER BILLS

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getBillsByCustomer(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        findCustomer(shopId, customerId);

        return mapBills(
                transactionRepository
                        .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                                shopId,
                                customerId
                        )
        );
    }

    // GET BILLS BY TRANSACTION STATUS

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getBillsByTransactionStatus(
            Long shopId,
            TransactionStatus status
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapBills(
                transactionRepository
                        .findByShopIdAndTransactionStatus(
                                shopId,
                                status
                        )
        );
    }

    // GET BILLS BY PAYMENT STATUS

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getBillsByPaymentStatus(
            Long shopId,
            PaymentStatus status
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return transactionRepository
                .findByShopIdAndPaymentStatus(
                        shopId,
                        status
                )
                .stream()
                .filter(bill ->
                        bill.getTransactionStatus()
                                == TransactionStatus.CONFIRMED
                )
                .map(BillingMapper::toBillResponse)
                .toList();
    }

    // ADD PRODUCT TO BILL

    @Override
    public BillResponse addItem(
            Long shopId,
            Long transactionId,
            BillItemRequest request
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        addProductToBill(
                bill,
                shopId,
                request
        );

        return saveRecalculatedBill(bill);
    }

    // UPDATE PRODUCT QUANTITY

    @Override
    public BillResponse updateItemQuantity(
            Long shopId,
            Long transactionId,
            Long itemId,
            BigDecimal quantity
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        validateQuantity(quantity);

        TransactionItem item = findBillItem(
                bill,
                itemId
        );

        Product product = findActiveProduct(
                shopId,
                item.getProduct().getId()
        );

        validateStock(product, quantity);

        item.setQuantity(
                CalculationUtils.quantity(quantity)
        );

        return saveRecalculatedBill(bill);
    }

    // REMOVE PRODUCT

    @Override
    public BillResponse removeItem(
            Long shopId,
            Long transactionId,
            Long itemId
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        TransactionItem item = findBillItem(
                bill,
                itemId
        );

        bill.getItems().remove(item);

        // RESET DISCOUNT IF IT EXCEEDS NEW SUBTOTAL

        BigDecimal subtotal =
                bill.getItems()
                        .stream()
                        .map(value ->
                                CalculationUtils.multiply(
                                        value.getQuantity(),
                                        value.getSellingPrice()
                                )
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        if (bill.getDiscount().compareTo(subtotal) > 0) {

            bill.setDiscount(BigDecimal.ZERO);
        }

        return saveRecalculatedBill(bill);
    }

    // ASSIGN CUSTOMER

    @Override
    public BillResponse assignCustomer(
            Long shopId,
            Long transactionId,
            Long customerId
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        bill.setCustomer(
                customerId == null
                        ? null
                        : findActiveCustomer(
                        shopId,
                        customerId
                )
        );

        return saveRecalculatedBill(bill);
    }

    // APPLY DISCOUNT

    @Override
    public BillResponse applyDiscount(
            Long shopId,
            Long transactionId,
            BigDecimal discount
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        FinancialUtils.validateMoney(
                discount,
                "Discount"
        );

        bill.setDiscount(
                CalculationUtils.money(discount)
        );

        return saveRecalculatedBill(bill);
    }

    // UPDATE BILL NOTES

    @Override
    public BillResponse updateBillNotes(
            Long shopId,
            Long transactionId,
            String notes
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        if (notes != null && notes.length() > 255) {

            throw new BadRequestException(
                    "Notes cannot exceed 255 characters"
            );
        }

        bill.setNotes(
                ValidationUtils.optionalText(notes)
        );

        return saveRecalculatedBill(bill);
    }

    // RECALCULATE BILL

    @Override
    public BillResponse recalculateBill(
            Long shopId,
            Long transactionId
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        return saveRecalculatedBill(bill);
    }

    // REQUEST CONFIRMATION

    @Override
    public BillResponse requestConfirmation(
            Long shopId,
            Long transactionId
    ) {

        Transaction bill = findEditableBill(
                shopId,
                transactionId
        );

        validateBillItems(bill);

        FinancialUtils.recalculateBill(bill);

        bill.setTransactionStatus(
                TransactionStatus.PENDING_CONFIRMATION
        );

        return BillingMapper.toBillResponse(
                transactionRepository.save(bill)
        );
    }

    // CONFIRM BILL

    @Override
    public BillResponse confirmBill(
            Long shopId,
            BillConfirmationRequest request
    ) {

        Transaction bill = findBill(
                shopId,
                request.getTransactionId()
        );

        // PREVENT DUPLICATE CONFIRMATION

        if (bill.getTransactionStatus()
                == TransactionStatus.CONFIRMED) {

            return BillingMapper.toBillResponse(bill);
        }

        validateEditable(bill);

        validateBillItems(bill);

        String requestId = ValidationUtils.requiredText(
                request.getRequestId(),
                "Request ID"
        );

        if (paymentRepository
                .findByRequestId(requestId)
                .isPresent()) {

            throw new DuplicateResourceException(
                    "Payment request ID is already in use"
            );
        }

        FinancialUtils.recalculateBill(bill);

        BigDecimal paidAmount = CalculationUtils.zeroIfNull(
                request.getPaidAmount()
        );

        FinancialUtils.validateMoney(
                paidAmount,
                "Paid amount"
        );

        if (paidAmount.compareTo(bill.getTotalAmount()) > 0) {

            throw new BadRequestException(
                    "Paid amount cannot exceed bill total"
            );
        }

        if (request.getPaymentMethod() == null) {

            throw new BadRequestException(
                    "Payment method is required"
            );
        }

        if (paidAmount.signum() > 0) {

            FinancialUtils.validatePaymentMethod(
                    request.getPaymentMethod()
            );
        }

        BigDecimal pendingAmount =
                bill.getTotalAmount().subtract(paidAmount);

        if (pendingAmount.signum() > 0
                && bill.getCustomer() == null) {

            throw new BadRequestException(
                    "A registered customer is required "
                            + "for credit purchases"
            );
        }

        if (bill.getCustomer() != null
                && !bill.getCustomer().isActive()) {

            throw new BadRequestException(
                    "Selected customer is inactive"
            );
        }

        if (request.getDueDate() != null
                && request.getDueDate().isBefore(
                bill.getTransactionDate()
        )) {

            throw new BadRequestException(
                    "Due date cannot be before bill date"
            );
        }

        // LOCK PRODUCTS IN CONSISTENT ORDER

        List<TransactionItem> items =
                bill.getItems()
                        .stream()
                        .sorted(
                                Comparator.comparing(
                                        item ->
                                                item.getProduct()
                                                        .getId()
                                )
                        )
                        .toList();

        for (TransactionItem item : items) {

            // FIXED: PRODUCT ID FIRST, SHOP ID SECOND

            Product product =
                    productRepository
                            .findProductForUpdate(
                                    item.getProduct().getId(),
                                    shopId
                            )
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Product not found: "
                                                    + item.getProductName()
                                    )
                            );

            if (!product.isActive()) {

                throw new BadRequestException(
                        product.getName() + " is inactive"
                );
            }

            validateStock(
                    product,
                    item.getQuantity()
            );

            deductStock(
                    bill,
                    product,
                    item
            );
        }

        bill.setPaidAmount(
                CalculationUtils.money(paidAmount)
        );

        FinancialUtils.updatePaymentStatus(bill);

        bill.setTransactionStatus(
                TransactionStatus.CONFIRMED
        );

        bill.setConfirmedAt(
                LocalDateTime.now()
        );

        if (request.getNotes() != null) {

            bill.setNotes(request.getNotes());
        }

        transactionRepository.save(bill);

        // RECORD INITIAL PAYMENT

        if (paidAmount.signum() > 0) {

            Payment payment = new Payment();

            payment.setRequestId(requestId);
            payment.setShop(bill.getShop());
            payment.setTransaction(bill);
            payment.setCustomer(bill.getCustomer());
            payment.setAmount(paidAmount);

            payment.setPaymentMethod(
                    request.getPaymentMethod()
            );

            payment.setKhataPayment(false);
            payment.setNotes(request.getNotes());

            payment.setPaymentDate(
                    LocalDateTime.now()
            );

            paymentRepository.save(payment);
        }

        // RECORD OUTSTANDING CREDIT

        if (bill.getPendingAmount().signum() > 0) {

            KhataEntry entry = new KhataEntry();

            entry.setShop(bill.getShop());
            entry.setCustomer(bill.getCustomer());
            entry.setTransaction(bill);

            entry.setDebitAmount(
                    bill.getPendingAmount()
            );

            entry.setCreditAmount(
                    BigDecimal.ZERO
            );

            entry.setDescription(
                    "Credit purchase - "
                            + bill.getInvoiceNumber()
            );

            entry.setDueDate(
                    request.getDueDate()
            );

            khataEntryRepository.save(entry);
        }

        return BillingMapper.toBillResponse(bill);
    }

    // CANCEL DRAFT BILL

    @Override
    public BillResponse cancelBill(
            Long shopId,
            Long transactionId,
            String reason
    ) {

        Transaction bill = findBill(
                shopId,
                transactionId
        );

        if (bill.getTransactionStatus()
                == TransactionStatus.CANCELLED) {

            return BillingMapper.toBillResponse(bill);
        }

        validateEditable(bill);

        bill.setTransactionStatus(
                TransactionStatus.CANCELLED
        );

        String notes =
                ValidationUtils.optionalText(reason);

        if (notes != null) {

            if (notes.length() > 255) {

                throw new BadRequestException(
                        "Cancellation reason is too long"
                );
            }

            bill.setNotes(notes);
        }

        return BillingMapper.toBillResponse(
                transactionRepository.save(bill)
        );
    }

    // ADD PRODUCT INTERNAL METHOD

    private void addProductToBill(
            Transaction bill,
            Long shopId,
            BillItemRequest request
    ) {

        validateQuantity(
                request.getQuantity()
        );

        Product product = findActiveProduct(
                shopId,
                request.getProductId()
        );

        Optional<TransactionItem> existing =
                bill.getItems()
                        .stream()
                        .filter(item ->
                                item.getProduct()
                                        .getId()
                                        .equals(product.getId())
                        )
                        .findFirst();

        if (existing.isPresent()) {

            TransactionItem item = existing.get();

            BigDecimal newQuantity =
                    item.getQuantity()
                            .add(request.getQuantity());

            validateStock(product, newQuantity);

            item.setQuantity(
                    CalculationUtils.quantity(newQuantity)
            );

        } else {

            validateStock(
                    product,
                    request.getQuantity()
            );

            TransactionItem item = new TransactionItem();

            item.setTransaction(bill);
            item.setProduct(product);
            item.setProductName(product.getName());

            item.setQuantity(
                    CalculationUtils.quantity(
                            request.getQuantity()
                    )
            );

            item.setUnit(product.getUnit());

            item.setPurchasePrice(
                    product.getPurchasePrice()
            );

            item.setSellingPrice(
                    product.getSellingPrice()
            );

            bill.getItems().add(item);
        }
    }

    // DEDUCT STOCK AND RECORD MOVEMENT

    private void deductStock(
            Transaction bill,
            Product product,
            TransactionItem item
    ) {

        BigDecimal previousStock =
                product.getStockQuantity();

        BigDecimal updatedStock =
                previousStock.subtract(
                        item.getQuantity()
                );

        product.setStockQuantity(updatedStock);

        productRepository.save(product);

        InventoryMovement movement =
                new InventoryMovement();

        movement.setShop(bill.getShop());
        movement.setProduct(product);
        movement.setTransaction(bill);

        movement.setMovementType(
                InventoryMovementType.SALE
        );

        movement.setQuantity(item.getQuantity());
        movement.setUnit(item.getUnit());
        movement.setPreviousStock(previousStock);
        movement.setUpdatedStock(updatedStock);

        movement.setPurchasePrice(
                item.getPurchasePrice()
        );

        movement.setReferenceNumber(
                bill.getInvoiceNumber()
        );

        movement.setReason(
                "Stock deducted for confirmed sale"
        );

        movement.setVoiceGenerated(
                bill.isVoiceGenerated()
        );

        inventoryMovementRepository.save(movement);
    }

    // FIND BILL

    private Transaction findBill(
            Long shopId,
            Long transactionId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                transactionId,
                "transaction ID"
        );

        return transactionRepository
                .findByIdAndShopId(
                        transactionId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill not found"
                        )
                );
    }

    // FIND EDITABLE BILL

    private Transaction findEditableBill(
            Long shopId,
            Long transactionId
    ) {

        Transaction bill = findBill(
                shopId,
                transactionId
        );

        validateEditable(bill);

        return bill;
    }

    // VALIDATE BILL STATUS

    private void validateEditable(
            Transaction bill
    ) {

        if (bill.getTransactionStatus()
                != TransactionStatus.DRAFT

                && bill.getTransactionStatus()
                != TransactionStatus.PENDING_CONFIRMATION) {

            throw new BusinessException(
                    "Only unconfirmed bills can be modified"
            );
        }
    }

    // FIND BILL ITEM

    private TransactionItem findBillItem(
            Transaction bill,
            Long itemId
    ) {

        return bill.getItems()
                .stream()
                .filter(item ->
                        Objects.equals(
                                item.getId(),
                                itemId
                        )
                )
                .findFirst()
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill item not found"
                        )
                );
    }

    // FIND ACTIVE PRODUCT

    private Product findActiveProduct(
            Long shopId,
            Long productId
    ) {

        Product product =
                productRepository
                        .findByIdAndShopId(
                                productId,
                                shopId
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found"
                                )
                        );

        if (!product.isActive()) {

            throw new BadRequestException(
                    "Product is inactive"
            );
        }

        return product;
    }

    // FIND CUSTOMER

    private Customer findCustomer(
            Long shopId,
            Long customerId
    ) {

        return customerRepository
                .findByIdAndShopId(
                        customerId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found"
                        )
                );
    }

    // FIND ACTIVE CUSTOMER

    private Customer findActiveCustomer(
            Long shopId,
            Long customerId
    ) {

        Customer customer = findCustomer(
                shopId,
                customerId
        );

        if (!customer.isActive()) {

            throw new BadRequestException(
                    "Customer is inactive"
            );
        }

        return customer;
    }

    // VALIDATE STOCK

    private void validateStock(
            Product product,
            BigDecimal quantity
    ) {

        if (product.getStockQuantity()
                .compareTo(quantity) < 0) {

            throw new InsufficientStockException(
                    product.getName(),
                    quantity,
                    product.getStockQuantity()
            );
        }
    }

    // VALIDATE QUANTITY

    private void validateQuantity(
            BigDecimal quantity
    ) {

        ValidationUtils.validatePositive(
                quantity,
                "Quantity"
        );

        ValidationUtils.validateScale(
                quantity,
                3,
                "Quantity"
        );
    }

    // VALIDATE BILL ITEMS

    private void validateBillItems(
            Transaction bill
    ) {

        if (bill.getItems() == null
                || bill.getItems().isEmpty()) {

            throw new BadRequestException(
                    "Add at least one product to the bill"
            );
        }
    }

    // RECALCULATE AND SAVE

    private BillResponse saveRecalculatedBill(
            Transaction bill
    ) {

        bill.setTransactionStatus(
                TransactionStatus.DRAFT
        );

        FinancialUtils.recalculateBill(bill);

        return BillingMapper.toBillResponse(
                transactionRepository.save(bill)
        );
    }

    // MAP BILL LIST

    private List<BillResponse> mapBills(
            List<Transaction> bills
    ) {

        return bills.stream()
                .map(BillingMapper::toBillResponse)
                .toList();
    }

    // GENERATE UNIQUE INVOICE NUMBER

    private String generateInvoiceNumber() {

        return "KV-"
                + LocalDate.now()
                .toString()
                .replace("-", "")
                + "-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }
}