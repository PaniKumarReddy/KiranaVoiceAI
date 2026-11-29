package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.ExpenseRequest;
import com.kiranavoice.dto.response.ExpenseResponse;

import com.kiranavoice.entity.Expense;
import com.kiranavoice.entity.Shop;

import com.kiranavoice.enums.ExpenseCategory;
import com.kiranavoice.enums.PaymentMethod;

import com.kiranavoice.exception.*;

import com.kiranavoice.repository.ExpenseRepository;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.ExpenseService;

import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class ExpenseServiceImpl
        implements ExpenseService {

    private final ExpenseRepository expenseRepository;

    private final SecurityUtils securityUtils;

    // CREATE EXPENSE

    @Override
    public ExpenseResponse createExpense(
            Long shopId,
            ExpenseRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        validateExpenseRequest(request);

        String requestId =
                ValidationUtils.requiredText(
                        request.getRequestId(),
                        "Request ID"
                );

        Optional<Expense> existing =
                expenseRepository
                        .findByRequestId(requestId);

        if (existing.isPresent()) {

            Expense previous = existing.get();

            if (!previous.getShop().getId()
                    .equals(shopId)

                    || previous.getAmount()
                    .compareTo(
                            request.getAmount()
                    ) != 0

                    || previous.getCategory()
                    != request.getCategory()

                    || !previous.getTitle().equals(
                    request.getTitle().trim()
            )

                    || !Objects.equals(
                    previous.getExpenseDate(),
                    request.getExpenseDate()
            )

                    || previous.getPaymentMethod()
                    != request.getPaymentMethod()) {

                throw new DuplicateResourceException(
                        "Expense request ID is already in use"
                );
            }

            return ExpenseMapper.toResponse(previous);
        }

        Expense expense = new Expense();

        expense.setShop(shop);
        expense.setRequestId(requestId);

        applyExpenseDetails(
                expense,
                request
        );

        return ExpenseMapper.toResponse(
                expenseRepository.save(expense)
        );
    }

    // GET ALL EXPENSES

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getAllExpenses(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return mapExpenses(
                expenseRepository.findByShopId(shopId)
        );
    }

    // GET EXPENSE BY ID

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getExpenseById(
            Long shopId,
            Long expenseId
    ) {

        return ExpenseMapper.toResponse(
                findExpense(shopId, expenseId)
        );
    }

    // UPDATE EXPENSE

    @Override
    public ExpenseResponse updateExpense(
            Long shopId,
            Long expenseId,
            ExpenseRequest request
    ) {

        Expense expense =
                findExpense(shopId, expenseId);

        validateExpenseRequest(request);

        // PRESERVE ORIGINAL REQUEST ID

        applyExpenseDetails(
                expense,
                request
        );

        return ExpenseMapper.toResponse(
                expenseRepository.save(expense)
        );
    }

    // DELETE EXPENSE

    @Override
    public void deleteExpense(
            Long shopId,
            Long expenseId
    ) {

        Expense expense =
                findExpense(shopId, expenseId);

        expenseRepository.delete(expense);
    }

    // GET EXPENSES BY DATE

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpensesByDate(
            Long shopId,
            LocalDate date
    ) {

        securityUtils.getAuthorizedShop(shopId);

        if (date == null) {

            throw new BadRequestException(
                    "Expense date is required"
            );
        }

        return mapExpenses(
                expenseRepository
                        .findByShopIdAndExpenseDate(
                                shopId,
                                date
                        )
        );
    }

    // GET EXPENSES BETWEEN DATES

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse>
    getExpensesBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        return mapExpenses(
                expenseRepository
                        .findByShopIdAndExpenseDateBetween(
                                shopId,
                                startDate,
                                endDate
                        )
        );
    }

    // GET EXPENSES BY CATEGORY

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpensesByCategory(
            Long shopId,
            ExpenseCategory category
    ) {

        securityUtils.getAuthorizedShop(shopId);

        if (category == null) {

            throw new BadRequestException(
                    "Expense category is required"
            );
        }

        return mapExpenses(
                expenseRepository
                        .findByShopIdAndCategory(
                                shopId,
                                category
                        )
        );
    }

    // TOTAL EXPENSES BY DATE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalExpensesByDate(
            Long shopId,
            LocalDate date
    ) {

        securityUtils.getAuthorizedShop(shopId);

        if (date == null) {

            throw new BadRequestException(
                    "Expense date is required"
            );
        }

        return CalculationUtils.money(
                expenseRepository
                        .getTotalExpensesByDate(
                                shopId,
                                date
                        )
        );
    }

    // TOTAL EXPENSES BETWEEN DATES

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalExpensesBetweenDates(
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
                expenseRepository
                        .getTotalExpensesBetweenDates(
                                shopId,
                                startDate,
                                endDate
                        )
        );
    }

    // EXPENSE CATEGORY SUMMARY

    @Override
    @Transactional(readOnly = true)
    public Map<String, BigDecimal>
    getExpenseCategorySummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        Map<String, BigDecimal> summary =
                new LinkedHashMap<>();

        for (ExpenseCategory category :
                ExpenseCategory.values()) {

            summary.put(
                    category.name(),
                    CalculationUtils.money(
                            BigDecimal.ZERO
                    )
            );
        }

        List<Expense> expenses =
                expenseRepository
                        .findByShopIdAndExpenseDateBetween(
                                shopId,
                                startDate,
                                endDate
                        );

        for (Expense expense : expenses) {

            summary.merge(
                    expense.getCategory().name(),
                    CalculationUtils.money(
                            expense.getAmount()
                    ),
                    BigDecimal::add
            );
        }

        return summary;
    }

    // FIND AUTHORIZED EXPENSE

    private Expense findExpense(
            Long shopId,
            Long expenseId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                expenseId,
                "expense ID"
        );

        return expenseRepository
                .findByIdAndShopId(
                        expenseId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Expense not found"
                        )
                );
    }

    // VALIDATE EXPENSE

    private void validateExpenseRequest(
            ExpenseRequest request
    ) {

        ValidationUtils.requiredText(
                request.getTitle(),
                "Expense title"
        );

        ValidationUtils.validatePositive(
                request.getAmount(),
                "Expense amount"
        );

        FinancialUtils.validateMoney(
                request.getAmount(),
                "Expense amount"
        );

        if (request.getCategory() == null) {

            throw new BadRequestException(
                    "Expense category is required"
            );
        }

        if (request.getExpenseDate() == null) {

            throw new BadRequestException(
                    "Expense date is required"
            );
        }

        if (request.getExpenseDate()
                .isAfter(LocalDate.now())) {

            throw new BadRequestException(
                    "Expense date cannot be in the future"
            );
        }

        if (request.getPaymentMethod()
                == PaymentMethod.CREDIT) {

            throw new BadRequestException(
                    "Unpaid supplier expenses are not "
                            + "supported in this version"
            );
        }
    }

    // APPLY EXPENSE DETAILS

    private void applyExpenseDetails(
            Expense expense,
            ExpenseRequest request
    ) {

        expense.setTitle(
                ValidationUtils.requiredText(
                        request.getTitle(),
                        "Expense title"
                )
        );

        expense.setCategory(
                request.getCategory()
        );

        expense.setAmount(
                CalculationUtils.money(
                        request.getAmount()
                )
        );

        expense.setPaymentMethod(
                request.getPaymentMethod()
        );

        expense.setExpenseDate(
                request.getExpenseDate()
        );

        expense.setDescription(
                ValidationUtils.optionalText(
                        request.getDescription()
                )
        );

        expense.setVoiceGenerated(
                request.isVoiceGenerated()
        );
    }

    // MAP EXPENSE LIST

    private List<ExpenseResponse> mapExpenses(
            List<Expense> expenses
    ) {

        return expenses.stream()
                .sorted(
                        Comparator.comparing(
                                        Expense::getExpenseDate
                                )
                                .thenComparing(
                                        Expense::getId
                                )
                                .reversed()
                )
                .map(ExpenseMapper::toResponse)
                .toList();
    }
}