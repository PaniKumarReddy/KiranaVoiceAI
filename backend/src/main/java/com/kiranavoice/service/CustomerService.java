package com.kiranavoice.service;

import com.kiranavoice.dto.request.CustomerRequest;

import com.kiranavoice.dto.response.CustomerResponse;
import com.kiranavoice.dto.response.BillResponse;

import java.math.BigDecimal;
import java.util.List;

public interface CustomerService {

    // CREATE CUSTOMER

    CustomerResponse createCustomer(
            Long shopId,
            CustomerRequest request
    );

    // GET ALL CUSTOMERS

    List<CustomerResponse> getAllCustomers(
            Long shopId
    );

    // GET ACTIVE CUSTOMERS

    List<CustomerResponse> getActiveCustomers(
            Long shopId
    );

    // GET CUSTOMER BY ID

    CustomerResponse getCustomerById(
            Long shopId,
            Long customerId
    );

    // UPDATE CUSTOMER

    CustomerResponse updateCustomer(
            Long shopId,
            Long customerId,
            CustomerRequest request
    );

    // SEARCH CUSTOMER BY NAME OR PHONE

    List<CustomerResponse> searchCustomers(
            Long shopId,
            String keyword
    );

    // GET CUSTOMER BY PHONE NUMBER

    List<CustomerResponse> getCustomersByPhoneNumber(
            Long shopId,
            String phoneNumber
    );

    // GET CUSTOMER PURCHASE HISTORY

    List<BillResponse> getCustomerTransactions(
            Long shopId,
            Long customerId
    );

    // GET CUSTOMER PENDING BALANCE

    BigDecimal getCustomerPendingBalance(
            Long shopId,
            Long customerId
    );

    // UPDATE CUSTOMER STATUS

    CustomerResponse updateCustomerStatus(
            Long shopId,
            Long customerId,
            boolean active
    );

    // DELETE OR DEACTIVATE CUSTOMER

    void deleteCustomer(
            Long shopId,
            Long customerId
    );
}