package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.KhataPaymentRequest;

import com.kiranavoice.dto.response.KhataResponse;
import com.kiranavoice.dto.response.KhataEntryResponse;
import com.kiranavoice.dto.response.PaymentResponse;

import com.kiranavoice.entity.Customer;
import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.Payment;
import com.kiranavoice.entity.KhataEntry;

import com.kiranavoice.enums.TransactionStatus;

import com.kiranavoice.exception.*;

import com.kiranavoice.repository.*;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.KhataService;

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
public class KhataServiceImpl
        implements KhataService {

    private final KhataEntryRepository
            khataEntryRepository;

    private final CustomerRepository
            customerRepository;

    private final TransactionRepository
            transactionRepository;

    private final PaymentRepository
            paymentRepository;

    private final SecurityUtils securityUtils;

    // GET CUSTOMER KHATA

    @Override
    @Transactional(readOnly = true)
    public KhataResponse getCustomerKhata(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        Customer customer =
                findCustomer(shopId, customerId);

        return buildKhataResponse(customer);
    }

    // GET PENDING CUSTOMERS

    @Override
    @Transactional(readOnly = true)
    public List<KhataResponse> getPendingCustomers(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return customerRepository
                .findByShopId(shopId)
                .stream()
                .map(this::buildKhataResponse)
                .filter(response ->
                        response.getPendingBalance()
                                .signum() > 0
                )
                .sorted(
                        Comparator.comparing(
                                KhataResponse::getPendingBalance
                        ).reversed()
                )
                .toList();
    }

    // GET ALL KHATA ENTRIES

    @Override
    @Transactional(readOnly = true)
    public List<KhataEntryResponse> getAllKhataEntries(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        List<KhataEntry> entries =
                khataEntryRepository
                        .findByShopIdOrderByCreatedAtDesc(
                                shopId
                        );

        return mapEntries(entries);
    }

    // GET CUSTOMER KHATA HISTORY

    @Override
    @Transactional(readOnly = true)
    public List<KhataEntryResponse>
    getCustomerKhataHistory(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        findCustomer(shopId, customerId);

        return mapEntries(
                khataEntryRepository
                        .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                                shopId,
                                customerId
                        )
        );
    }

    // COLLECT PENDING PAYMENT

    @Override
    public PaymentResponse collectPendingPayment(
            Long shopId,
            KhataPaymentRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        Customer customer =
                findCustomer(
                        shopId,
                        request.getCustomerId()
                );

        String requestId =
                ValidationUtils.requiredText(
                        request.getRequestId(),
                        "Request ID"
                );

        BigDecimal amount =
                request.getAmount();

        ValidationUtils.validatePositive(
                amount,
                "Payment amount"
        );

        FinancialUtils.validateMoney(
                amount,
                "Payment amount"
        );

        FinancialUtils.validatePaymentMethod(
                request.getPaymentMethod()
        );

        Optional<Payment> existing =
                paymentRepository
                        .findByRequestId(requestId);

        if (existing.isPresent()) {

            Payment payment = existing.get();

            if (!payment.getShop().getId()
                    .equals(shopId)

                    || payment.getCustomer() == null

                    || !payment.getCustomer().getId()
                    .equals(customer.getId())

                    || !payment.isKhataPayment()

                    || payment.getAmount()
                    .compareTo(amount) != 0

                    || payment.getPaymentMethod()
                    != request.getPaymentMethod()) {

                throw new DuplicateResourceException(
                        "Request ID is already in use"
                );
            }

            return PaymentMapper.toPaymentResponse(
                    payment
            );
        }

        BigDecimal pendingBalance =
                CalculationUtils.money(
                        khataEntryRepository
                                .getCustomerPendingBalance(
                                        shopId,
                                        customer.getId()
                                )
                );

        if (pendingBalance.signum() <= 0) {

            throw new BusinessException(
                    "Customer has no pending payments"
            );
        }

        if (amount.compareTo(pendingBalance) > 0) {

            throw new BadRequestException(
                    "Payment exceeds customer pending balance"
            );
        }

        // FIND OLDEST OUTSTANDING BILLS

        List<Transaction> outstandingBills =
                getOutstandingBills(
                        shopId,
                        customer.getId()
                );

        BigDecimal totalOutstanding =
                outstandingBills.stream()
                        .map(Transaction::getPendingAmount)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        if (totalOutstanding.compareTo(
                pendingBalance
        ) != 0) {

            throw new BusinessException(
                    "Customer ledger and bill balances "
                            + "require reconciliation"
            );
        }

        // CREATE PAYMENT RECORD

        Payment payment = new Payment();

        payment.setRequestId(requestId);
        payment.setShop(shop);
        payment.setCustomer(customer);
        payment.setAmount(amount);

        payment.setPaymentMethod(
                request.getPaymentMethod()
        );

        payment.setReferenceNumber(
                request.getReferenceNumber()
        );

        payment.setNotes(request.getNotes());

        payment.setKhataPayment(true);

        payment.setPaymentDate(
                LocalDateTime.now()
        );

        Payment savedPayment =
                paymentRepository.save(payment);

        // ALLOCATE PAYMENT TO OUTSTANDING BILLS

        BigDecimal remaining = amount;

        for (Transaction bill : outstandingBills) {

            if (remaining.signum() <= 0) {
                break;
            }

            BigDecimal allocated =
                    remaining.min(
                            bill.getPendingAmount()
                    );

            bill.setPaidAmount(
                    bill.getPaidAmount()
                            .add(allocated)
            );

            FinancialUtils.updatePaymentStatus(
                    bill
            );

            transactionRepository.save(bill);

            // RECORD CREDIT ENTRY FOR EACH BILL

            KhataEntry entry = new KhataEntry();

            entry.setShop(shop);
            entry.setCustomer(customer);
            entry.setTransaction(bill);
            entry.setPayment(savedPayment);

            entry.setDebitAmount(
                    BigDecimal.ZERO
            );

            entry.setCreditAmount(
                    allocated
            );

            entry.setDescription(
                    "Khata repayment - "
                            + bill.getInvoiceNumber()
            );

            khataEntryRepository.save(entry);

            remaining =
                    remaining.subtract(allocated);
        }

        if (remaining.signum() != 0) {

            throw new BusinessException(
                    "Unable to allocate complete payment"
            );
        }

        return PaymentMapper.toPaymentResponse(
                savedPayment
        );
    }

    // GET CUSTOMER PENDING BALANCE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getCustomerPendingBalance(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        findCustomer(shopId, customerId);

        return CalculationUtils.money(
                khataEntryRepository
                        .getCustomerPendingBalance(
                                shopId,
                                customerId
                        )
        );
    }

    // GET TOTAL PENDING BALANCE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalPendingBalance(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return CalculationUtils.money(
                khataEntryRepository
                        .getTotalPendingBalance(shopId)
        );
    }

    // GET OVERDUE CUSTOMERS

    @Override
    @Transactional(readOnly = true)
    public List<KhataResponse> getOverdueCustomers(
            Long shopId,
            LocalDate date
    ) {

        securityUtils.getAuthorizedShop(shopId);

        if (date == null) {

            throw new BadRequestException(
                    "Date is required"
            );
        }

        return customerRepository
                .findByShopId(shopId)
                .stream()
                .map(customer ->
                        buildKhataResponse(
                                customer,
                                date
                        )
                )
                .filter(response ->
                        response.getOverdueAmount()
                                .signum() > 0
                )
                .toList();
    }

    // GET UPCOMING DUE PAYMENTS

    @Override
    @Transactional(readOnly = true)
    public List<KhataResponse> getUpcomingDuePayments(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        return customerRepository
                .findByShopId(shopId)
                .stream()
                .filter(customer ->
                        getOutstandingBills(
                                shopId,
                                customer.getId()
                        )
                                .stream()
                                .anyMatch(bill -> {

                                    LocalDate dueDate =
                                            findBillDueDate(bill);

                                    return dueDate != null

                                            && !dueDate.isBefore(
                                            startDate
                                    )

                                            && !dueDate.isAfter(
                                            endDate
                                    );
                                })
                )
                .map(this::buildKhataResponse)
                .toList();
    }

    // GET KHATA ENTRIES BY TRANSACTION

    @Override
    @Transactional(readOnly = true)
    public List<KhataEntryResponse>
    getEntriesByTransaction(
            Long shopId,
            Long transactionId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        transactionRepository
                .findByIdAndShopId(
                        transactionId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Transaction not found"
                        )
                );

        List<KhataEntry> selected =
                khataEntryRepository
                        .findByShopIdAndTransactionId(
                                shopId,
                                transactionId
                        );

        if (selected.isEmpty()) {
            return List.of();
        }

        Long customerId =
                selected.getFirst()
                        .getCustomer()
                        .getId();

        Set<Long> selectedIds =
                new HashSet<>();

        for (KhataEntry entry : selected) {

            selectedIds.add(entry.getId());
        }

        return getCustomerKhataHistory(
                shopId,
                customerId
        )
                .stream()
                .filter(entry ->
                        selectedIds.contains(
                                entry.getId()
                        )
                )
                .toList();
    }

    // BUILD CUSTOMER KHATA

    private KhataResponse buildKhataResponse(
            Customer customer
    ) {

        return buildKhataResponse(
                customer,
                LocalDate.now()
        );
    }

    private KhataResponse buildKhataResponse(
            Customer customer,
            LocalDate referenceDate
    ) {

        Long shopId =
                customer.getShop().getId();

        Long customerId =
                customer.getId();

        List<KhataEntry> entries =
                khataEntryRepository
                        .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                                shopId,
                                customerId
                        );

        BigDecimal totalDebit =
                entries.stream()
                        .map(KhataEntry::getDebitAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalCredit =
                entries.stream()
                        .map(KhataEntry::getCreditAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal pendingBalance =
                totalDebit.subtract(totalCredit);

        BigDecimal overdueAmount =
                BigDecimal.ZERO;

        LocalDate nextDueDate = null;

        List<Transaction> outstandingBills =
                getOutstandingBills(
                        shopId,
                        customerId
                );

        for (Transaction bill : outstandingBills) {

            LocalDate dueDate =
                    findBillDueDate(bill);

            if (dueDate == null) {
                continue;
            }

            if (dueDate.isBefore(referenceDate)) {

                overdueAmount =
                        overdueAmount.add(
                                bill.getPendingAmount()
                        );

            } else if (
                    nextDueDate == null
                            || dueDate.isBefore(
                            nextDueDate
                    )
            ) {

                nextDueDate = dueDate;
            }
        }

        return KhataResponse.builder()
                .customerId(customerId)
                .customerName(customer.getName())
                .phoneNumber(customer.getPhoneNumber())

                .totalDebit(
                        CalculationUtils.money(
                                totalDebit
                        )
                )

                .totalCredit(
                        CalculationUtils.money(
                                totalCredit
                        )
                )

                .pendingBalance(
                        CalculationUtils.money(
                                pendingBalance
                        )
                )

                .overdueAmount(
                        CalculationUtils.money(
                                overdueAmount
                        )
                )

                .nextDueDate(nextDueDate)

                .entries(
                        mapEntries(entries)
                )

                .build();
    }

    // GET OUTSTANDING BILLS

    private List<Transaction> getOutstandingBills(
            Long shopId,
            Long customerId
    ) {

        return transactionRepository
                .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                        shopId,
                        customerId
                )
                .stream()
                .filter(bill ->
                        bill.getTransactionStatus()
                                == TransactionStatus.CONFIRMED

                                && bill.getPendingAmount()
                                .signum() > 0
                )
                .sorted(
                        Comparator.comparing(
                                        Transaction::getTransactionDate
                                )
                                .thenComparing(
                                        Transaction::getId
                                )
                )
                .toList();
    }

    // FIND BILL DUE DATE

    private LocalDate findBillDueDate(
            Transaction bill
    ) {

        return khataEntryRepository
                .findByShopIdAndTransactionId(
                        bill.getShop().getId(),
                        bill.getId()
                )
                .stream()
                .filter(entry ->
                        CalculationUtils.zeroIfNull(
                                entry.getDebitAmount()
                        ).signum() > 0
                )
                .map(KhataEntry::getDueDate)
                .filter(Objects::nonNull)
                .min(LocalDate::compareTo)
                .orElse(null);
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

    // MAP ENTRIES WITH RUNNING CUSTOMER BALANCE

    private List<KhataEntryResponse> mapEntries(
            List<KhataEntry> entries
    ) {

        List<KhataEntry> sorted =
                entries.stream()
                        .sorted(
                                Comparator.comparing(
                                                KhataEntry::getCreatedAt
                                        )
                                        .thenComparing(
                                                KhataEntry::getId
                                        )
                        )
                        .toList();

        Map<Long, BigDecimal> balances =
                new HashMap<>();

        List<KhataEntryResponse> responses =
                new ArrayList<>();

        for (KhataEntry entry : sorted) {

            Long customerId =
                    entry.getCustomer().getId();

            BigDecimal balance =
                    balances.getOrDefault(
                            customerId,
                            BigDecimal.ZERO
                    );

            balance = balance.add(
                    CalculationUtils.zeroIfNull(
                            entry.getDebitAmount()
                    )
            ).subtract(
                    CalculationUtils.zeroIfNull(
                            entry.getCreditAmount()
                    )
            );

            balances.put(customerId, balance);

            responses.add(
                    PaymentMapper.toKhataEntryResponse(
                            entry,
                            CalculationUtils.money(
                                    balance
                            )
                    )
            );
        }

        Collections.reverse(responses);

        return responses;
    }
}