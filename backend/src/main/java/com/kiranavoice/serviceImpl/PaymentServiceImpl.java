package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.PaymentRequest;
import com.kiranavoice.dto.response.PaymentResponse;

import com.kiranavoice.entity.Payment;
import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.KhataEntry;

import com.kiranavoice.enums.PaymentMethod;
import com.kiranavoice.enums.TransactionStatus;

import com.kiranavoice.exception.*;

import com.kiranavoice.repository.PaymentRepository;
import com.kiranavoice.repository.TransactionRepository;
import com.kiranavoice.repository.CustomerRepository;
import com.kiranavoice.repository.KhataEntryRepository;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.PaymentService;

import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl
        implements PaymentService {

    private final PaymentRepository paymentRepository;

    private final TransactionRepository
            transactionRepository;

    private final CustomerRepository
            customerRepository;

    private final KhataEntryRepository
            khataEntryRepository;

    private final SecurityUtils securityUtils;

    // RECORD PAYMENT

    @Override
    public PaymentResponse recordPayment(
            Long shopId,
            PaymentRequest request
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String requestId =
                ValidationUtils.requiredText(
                        request.getRequestId(),
                        "Request ID"
                );

        Optional<Payment> existing =
                paymentRepository
                        .findByRequestId(requestId);

        if (existing.isPresent()) {

            Payment payment = existing.get();

            if (!payment.getShop().getId()
                    .equals(shopId)

                    || payment.getTransaction() == null

                    || !payment.getTransaction().getId()
                    .equals(
                            request.getTransactionId()
                    )

                    || payment.getAmount().compareTo(
                    request.getAmount()
            ) != 0

                    || payment.getPaymentMethod()
                    != request.getPaymentMethod()

                    || payment.isKhataPayment()) {

                throw new DuplicateResourceException(
                        "Request ID is already in use"
                );
            }

            return PaymentMapper.toPaymentResponse(
                    payment
            );
        }

        Transaction bill =
                findTransaction(
                        shopId,
                        request.getTransactionId()
                );

        if (bill.getTransactionStatus()
                != TransactionStatus.CONFIRMED) {

            throw new BusinessException(
                    "Payments can only be recorded "
                            + "for confirmed bills"
            );
        }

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

        if (amount.compareTo(
                bill.getPendingAmount()
        ) > 0) {

            throw new BadRequestException(
                    "Payment exceeds pending bill amount"
            );
        }

        Payment payment = new Payment();

        payment.setRequestId(requestId);
        payment.setShop(bill.getShop());
        payment.setTransaction(bill);
        payment.setCustomer(bill.getCustomer());

        payment.setAmount(
                CalculationUtils.money(amount)
        );

        payment.setPaymentMethod(
                request.getPaymentMethod()
        );

        payment.setReferenceNumber(
                request.getReferenceNumber()
        );

        payment.setNotes(request.getNotes());

        payment.setKhataPayment(false);

        payment.setPaymentDate(
                LocalDateTime.now()
        );

        Payment savedPayment =
                paymentRepository.save(payment);

        // UPDATE BILL PAYMENT

        bill.setPaidAmount(
                bill.getPaidAmount().add(amount)
        );

        FinancialUtils.updatePaymentStatus(bill);

        transactionRepository.save(bill);

        // REDUCE CUSTOMER CREDIT BALANCE

        if (bill.getCustomer() != null) {

            KhataEntry entry = new KhataEntry();

            entry.setShop(bill.getShop());
            entry.setCustomer(bill.getCustomer());
            entry.setTransaction(bill);
            entry.setPayment(savedPayment);

            entry.setDebitAmount(
                    BigDecimal.ZERO
            );

            entry.setCreditAmount(
                    CalculationUtils.money(amount)
            );

            entry.setDescription(
                    "Payment received - "
                            + bill.getInvoiceNumber()
            );

            khataEntryRepository.save(entry);
        }

        return PaymentMapper.toPaymentResponse(
                savedPayment
        );
    }

    // GET PAYMENT BY ID

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(
            Long shopId,
            Long paymentId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        Payment payment =
                paymentRepository
                        .findById(paymentId)
                        .filter(value ->
                                value.getShop().getId()
                                        .equals(shopId)
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Payment not found"
                                )
                        );

        return PaymentMapper.toPaymentResponse(
                payment
        );
    }

    // GET ALL PAYMENTS

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapPayments(
                paymentRepository
                        .findByShopIdOrderByPaymentDateDesc(
                                shopId
                        )
        );
    }

    // GET PAYMENTS BY TRANSACTION

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse>
    getPaymentsByTransaction(
            Long shopId,
            Long transactionId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        findTransaction(shopId, transactionId);

        return mapPayments(
                paymentRepository
                        .findByShopIdAndTransactionId(
                                shopId,
                                transactionId
                        )
        );
    }

    // GET PAYMENTS BY CUSTOMER

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByCustomer(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        customerRepository
                .findByIdAndShopId(
                        customerId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found"
                        )
                );

        return mapPayments(
                paymentRepository
                        .findByShopIdAndCustomerId(
                                shopId,
                                customerId
                        )
        );
    }

    // GET PAYMENTS BY METHOD

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByMethod(
            Long shopId,
            PaymentMethod paymentMethod
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapPayments(
                paymentRepository
                        .findByShopIdAndPaymentMethod(
                                shopId,
                                paymentMethod
                        )
        );
    }

    // GET PAYMENTS BY DATE

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByDate(
            Long shopId,
            LocalDate date
    ) {

        return getPaymentsBetweenDates(
                shopId,
                date,
                date
        );
    }

    // GET PAYMENTS BETWEEN DATES

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse>
    getPaymentsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        LocalDateTime start =
                startDate.atStartOfDay();

        LocalDateTime end =
                endDate.plusDays(1).atStartOfDay();

        return paymentRepository
                .findByShopIdAndPaymentDateBetween(
                        shopId,
                        start,
                        end
                )
                .stream()
                .filter(payment ->
                        payment.getPaymentDate()
                                .isBefore(end)
                )
                .map(PaymentMapper::toPaymentResponse)
                .toList();
    }

    // TOTAL COLLECTED PAYMENTS

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalPaymentsCollected(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        return CalculationUtils.money(
                paymentRepository.getTotalPayments(
                        shopId,
                        startDate.atStartOfDay(),
                        endDate.plusDays(1)
                                .atStartOfDay()
                )
        );
    }

    // FIND AUTHORIZED TRANSACTION

    private Transaction findTransaction(
            Long shopId,
            Long transactionId
    ) {

        return transactionRepository
                .findByIdAndShopId(
                        transactionId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Transaction not found"
                        )
                );
    }

    // MAP PAYMENT LIST

    private List<PaymentResponse> mapPayments(
            List<Payment> payments
    ) {

        return payments.stream()
                .map(PaymentMapper::toPaymentResponse)
                .toList();
    }
}