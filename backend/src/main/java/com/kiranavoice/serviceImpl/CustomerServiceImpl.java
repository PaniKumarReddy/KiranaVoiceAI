package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.CustomerRequest;

import com.kiranavoice.dto.response.CustomerResponse;
import com.kiranavoice.dto.response.BillResponse;

import com.kiranavoice.entity.Customer;
import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.Transaction;

import com.kiranavoice.enums.TransactionStatus;

import com.kiranavoice.exception.BadRequestException;
import com.kiranavoice.exception.DuplicateResourceException;
import com.kiranavoice.exception.ResourceNotFoundException;
import com.kiranavoice.exception.BusinessException;

import com.kiranavoice.repository.CustomerRepository;
import com.kiranavoice.repository.TransactionRepository;
import com.kiranavoice.repository.KhataEntryRepository;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.CustomerService;

import com.kiranavoice.util.CatalogMapper;
import com.kiranavoice.util.BillingMapper;
import com.kiranavoice.util.CalculationUtils;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerServiceImpl
        implements CustomerService {

    private final CustomerRepository customerRepository;

    private final TransactionRepository
            transactionRepository;

    private final KhataEntryRepository
            khataEntryRepository;

    private final SecurityUtils securityUtils;

    // CREATE CUSTOMER

    @Override
    public CustomerResponse createCustomer(
            Long shopId,
            CustomerRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        validateCustomerRequest(request);

        validateDuplicatePhone(
                shopId,
                request.getPhoneNumber(),
                null
        );

        Customer customer = new Customer();

        customer.setShop(shop);

        applyCustomerDetails(
                customer,
                request
        );

        Customer savedCustomer =
                customerRepository.save(customer);

        return mapCustomer(savedCustomer);
    }

    // GET ALL CUSTOMERS

    @Override
    @Transactional(readOnly = true)
    public List<CustomerResponse> getAllCustomers(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return customerRepository
                .findByShopId(shopId)
                .stream()
                .map(this::mapCustomer)
                .toList();
    }

    // GET ACTIVE CUSTOMERS

    @Override
    @Transactional(readOnly = true)
    public List<CustomerResponse> getActiveCustomers(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return customerRepository
                .findByShopIdAndActiveTrue(shopId)
                .stream()
                .map(this::mapCustomer)
                .toList();
    }

    // GET CUSTOMER BY ID

    @Override
    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(
            Long shopId,
            Long customerId
    ) {

        Customer customer =
                findCustomer(shopId, customerId);

        return mapCustomer(customer);
    }

    // UPDATE CUSTOMER

    @Override
    public CustomerResponse updateCustomer(
            Long shopId,
            Long customerId,
            CustomerRequest request
    ) {

        Customer customer =
                findCustomer(shopId, customerId);

        validateCustomerRequest(request);

        validateDuplicatePhone(
                shopId,
                request.getPhoneNumber(),
                customerId
        );

        if (!request.isActive()) {

            validateDeactivation(
                    shopId,
                    customerId
            );
        }

        applyCustomerDetails(
                customer,
                request
        );

        return mapCustomer(
                customerRepository.save(customer)
        );
    }

    // SEARCH CUSTOMERS

    @Override
    @Transactional(readOnly = true)
    public List<CustomerResponse> searchCustomers(
            Long shopId,
            String keyword
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String value =
                ValidationUtils.optionalText(keyword);

        if (value == null) {
            return getActiveCustomers(shopId);
        }

        String search =
                value.toLowerCase(Locale.ROOT);

        return customerRepository
                .findByShopIdAndActiveTrue(shopId)
                .stream()
                .filter(customer ->
                        contains(
                                customer.getName(),
                                search
                        )
                                || contains(
                                customer.getPhoneNumber(),
                                search
                        )
                                || contains(
                                customer.getEmail(),
                                search
                        )
                )
                .map(this::mapCustomer)
                .toList();
    }

    // GET CUSTOMERS BY PHONE NUMBER

    @Override
    @Transactional(readOnly = true)
    public List<CustomerResponse> getCustomersByPhoneNumber(
            Long shopId,
            String phoneNumber
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String phone =
                ValidationUtils.requiredText(
                        phoneNumber,
                        "Phone number"
                );

        return customerRepository
                .findByShopIdAndPhoneNumber(
                        shopId,
                        phone
                )
                .stream()
                .map(this::mapCustomer)
                .toList();
    }

    // GET CUSTOMER TRANSACTION HISTORY

    @Override
    @Transactional(readOnly = true)
    public List<BillResponse> getCustomerTransactions(
            Long shopId,
            Long customerId
    ) {

        findCustomer(shopId, customerId);

        return transactionRepository
                .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                        shopId,
                        customerId
                )
                .stream()
                .filter(transaction ->
                        transaction.getTransactionStatus()
                                == TransactionStatus.CONFIRMED
                )
                .map(BillingMapper::toBillResponse)
                .toList();
    }

    // GET CUSTOMER PENDING BALANCE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getCustomerPendingBalance(
            Long shopId,
            Long customerId
    ) {

        findCustomer(shopId, customerId);

        return CalculationUtils.money(
                khataEntryRepository
                        .getCustomerPendingBalance(
                                shopId,
                                customerId
                        )
        );
    }

    // UPDATE CUSTOMER STATUS

    @Override
    public CustomerResponse updateCustomerStatus(
            Long shopId,
            Long customerId,
            boolean active
    ) {

        Customer customer =
                findCustomer(shopId, customerId);

        if (!active) {

            validateDeactivation(
                    shopId,
                    customerId
            );
        }

        customer.setActive(active);

        return mapCustomer(
                customerRepository.save(customer)
        );
    }

    // DELETE OR DEACTIVATE CUSTOMER

    @Override
    public void deleteCustomer(
            Long shopId,
            Long customerId
    ) {

        Customer customer =
                findCustomer(shopId, customerId);

        validateDeactivation(
                shopId,
                customerId
        );

        customer.setActive(false);

        customerRepository.save(customer);
    }

    // FIND AUTHORIZED CUSTOMER

    private Customer findCustomer(
            Long shopId,
            Long customerId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                customerId,
                "customer ID"
        );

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

    // VALIDATE CUSTOMER REQUEST

    private void validateCustomerRequest(
            CustomerRequest request
    ) {

        ValidationUtils.requiredText(
                request.getName(),
                "Customer name"
        );

        String phone =
                ValidationUtils.optionalText(
                        request.getPhoneNumber()
                );

        if (phone != null
                && !phone.matches("[6-9][0-9]{9}")) {

            throw new BadRequestException(
                    "Enter a valid Indian mobile number"
            );
        }
    }

    // VALIDATE DUPLICATE PHONE NUMBER

    private void validateDuplicatePhone(
            Long shopId,
            String phoneNumber,
            Long currentCustomerId
    ) {

        String phone =
                ValidationUtils.optionalText(
                        phoneNumber
                );

        if (phone == null) {
            return;
        }

        boolean exists =
                customerRepository
                        .findByShopIdAndPhoneNumber(
                                shopId,
                                phone
                        )
                        .stream()
                        .anyMatch(customer ->
                                !customer.getId()
                                        .equals(
                                                currentCustomerId
                                        )
                        );

        if (exists) {

            throw new DuplicateResourceException(
                    "A customer with this phone number "
                            + "already exists in this shop"
            );
        }
    }

    // VALIDATE CUSTOMER DEACTIVATION

    private void validateDeactivation(
            Long shopId,
            Long customerId
    ) {

        BigDecimal pendingBalance =
                CalculationUtils.zeroIfNull(
                        khataEntryRepository
                                .getCustomerPendingBalance(
                                        shopId,
                                        customerId
                                )
                );

        if (pendingBalance.signum() > 0) {

            throw new BusinessException(
                    "Customer cannot be deactivated "
                            + "while pending payments exist"
            );
        }

        boolean hasOpenBills =
                transactionRepository
                        .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                                shopId,
                                customerId
                        )
                        .stream()
                        .anyMatch(transaction ->
                                transaction.getTransactionStatus()
                                        == TransactionStatus.DRAFT

                                        || transaction.getTransactionStatus()
                                        == TransactionStatus
                                        .PENDING_CONFIRMATION
                        );

        if (hasOpenBills) {

            throw new BusinessException(
                    "Complete or cancel the customer's "
                            + "open bills before deactivation"
            );
        }
    }

    // APPLY CUSTOMER DETAILS

    private void applyCustomerDetails(
            Customer customer,
            CustomerRequest request
    ) {

        customer.setName(
                ValidationUtils.requiredText(
                        request.getName(),
                        "Customer name"
                )
        );

        customer.setPhoneNumber(
                ValidationUtils.optionalText(
                        request.getPhoneNumber()
                )
        );

        String email =
                ValidationUtils.optionalText(
                        request.getEmail()
                );

        customer.setEmail(
                email == null
                        ? null
                        : email.toLowerCase(Locale.ROOT)
        );

        customer.setAddress(
                ValidationUtils.optionalText(
                        request.getAddress()
                )
        );

        customer.setNotes(
                ValidationUtils.optionalText(
                        request.getNotes()
                )
        );

        customer.setActive(request.isActive());
    }

    // MAP CUSTOMER WITH BUSINESS SUMMARY

    private CustomerResponse mapCustomer(
            Customer customer
    ) {

        Long shopId =
                customer.getShop().getId();

        Long customerId =
                customer.getId();

        List<Transaction> transactions =
                transactionRepository
                        .findByShopIdAndCustomerIdOrderByCreatedAtDesc(
                                shopId,
                                customerId
                        )
                        .stream()
                        .filter(transaction ->
                                transaction.getTransactionStatus()
                                        == TransactionStatus.CONFIRMED
                        )
                        .toList();

        BigDecimal totalPurchases =
                transactions.stream()
                        .map(Transaction::getTotalAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal pendingBalance =
                CalculationUtils.zeroIfNull(
                        khataEntryRepository
                                .getCustomerPendingBalance(
                                        shopId,
                                        customerId
                                )
                );

        return CatalogMapper.toCustomerResponse(
                customer,
                totalPurchases,
                pendingBalance,
                transactions.size()
        );
    }

    // CASE INSENSITIVE SEARCH

    private boolean contains(
            String value,
            String keyword
    ) {

        return value != null
                && value.toLowerCase(Locale.ROOT)
                .contains(keyword);
    }
}