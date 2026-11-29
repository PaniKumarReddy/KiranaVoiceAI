package com.kiranavoice.util;

import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.TransactionItem;

import com.kiranavoice.dto.response.BillResponse;
import com.kiranavoice.dto.response.BillItemResponse;

import java.util.List;

public final class BillingMapper {

    private BillingMapper() {
    }

    // BILL ITEM MAPPER

    public static BillItemResponse toBillItemResponse(
            TransactionItem item
    ) {

        return BillItemResponse.builder()
                .id(item.getId())

                .productId(
                        item.getProduct() == null
                                ? null
                                : item.getProduct().getId()
                )

                .productName(item.getProductName())
                .quantity(item.getQuantity())
                .unit(item.getUnit())
                .purchasePrice(item.getPurchasePrice())
                .sellingPrice(item.getSellingPrice())
                .totalAmount(item.getTotalAmount())
                .totalPurchaseCost(
                        item.getTotalPurchaseCost()
                )
                .profit(item.getProfit())
                .build();
    }

    // BILL MAPPER

    public static BillResponse toBillResponse(
            Transaction transaction
    ) {

        List<BillItemResponse> items =
                transaction.getItems() == null
                        ? List.of()
                        : transaction.getItems()
                        .stream()
                        .map(
                                BillingMapper
                                        ::toBillItemResponse
                        )
                        .toList();

        return BillResponse.builder()
                .id(transaction.getId())
                .invoiceNumber(
                        transaction.getInvoiceNumber()
                )
                .requestId(transaction.getRequestId())

                .shopId(
                        transaction.getShop().getId()
                )

                .shopName(
                        transaction.getShop().getShopName()
                )

                .customerId(
                        transaction.getCustomer() == null
                                ? null
                                : transaction.getCustomer()
                                .getId()
                )

                .customerName(
                        transaction.getCustomer() == null
                                ? "Walk-in Customer"
                                : transaction.getCustomer()
                                .getName()
                )

                .customerPhoneNumber(
                        transaction.getCustomer() == null
                                ? null
                                : transaction.getCustomer()
                                .getPhoneNumber()
                )

                .transactionDate(
                        transaction.getTransactionDate()
                )

                .items(items)

                .subtotal(transaction.getSubtotal())

                .discount(transaction.getDiscount())

                .totalAmount(
                        transaction.getTotalAmount()
                )

                .paidAmount(
                        transaction.getPaidAmount()
                )

                .pendingAmount(
                        transaction.getPendingAmount()
                )

                .totalPurchaseCost(
                        transaction.getTotalPurchaseCost()
                )

                .grossProfit(
                        transaction.getGrossProfit()
                )

                .profitMargin(
                        CalculationUtils.calculateMargin(
                                transaction.getGrossProfit(),
                                transaction.getTotalAmount()
                        )
                )

                .paymentStatus(
                        transaction.getPaymentStatus()
                )

                .transactionStatus(
                        transaction.getTransactionStatus()
                )

                .voiceGenerated(
                        transaction.isVoiceGenerated()
                )

                .voiceTranscript(
                        transaction.getVoiceTranscript()
                )

                .notes(transaction.getNotes())

                .createdAt(transaction.getCreatedAt())

                .confirmedAt(
                        transaction.getConfirmedAt()
                )

                .build();
    }
}