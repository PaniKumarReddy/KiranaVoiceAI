package com.kiranavoice.controller.expense;

import com.kiranavoice.dto.request.ExpenseRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.ExpenseResponse;
import com.kiranavoice.enums.ExpenseCategory;
import com.kiranavoice.service.ExpenseService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shops/{shopId}/expenses")
@RequiredArgsConstructor
@Validated
public class ExpenseController {

    private final ExpenseService expenseService;

    // CREATE EXPENSE

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseResponse>> createExpense(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody ExpenseRequest request
    ) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Expense recorded successfully",
                        expenseService.createExpense(
                                shopId,
                                request
                        )
                ));
    }

    // GET ALL EXPENSES

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getAllExpenses(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expenses retrieved successfully",
                expenseService.getAllExpenses(shopId)
        ));
    }

    // GET EXPENSE BY ID

    @GetMapping("/{expenseId}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> getExpenseById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long expenseId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expense retrieved successfully",
                expenseService.getExpenseById(
                        shopId,
                        expenseId
                )
        ));
    }

    // UPDATE EXPENSE

    @PutMapping("/{expenseId}")
    public ResponseEntity<ApiResponse<ExpenseResponse>> updateExpense(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long expenseId,
            @Valid @RequestBody ExpenseRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expense updated successfully",
                expenseService.updateExpense(
                        shopId,
                        expenseId,
                        request
                )
        ));
    }

    // DELETE EXPENSE

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long expenseId
    ) {

        expenseService.deleteExpense(
                shopId,
                expenseId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Expense deleted successfully",
                        null
                )
        );
    }

    // GET EXPENSES BY DATE

    @GetMapping("/date")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getExpensesByDate(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily expenses retrieved successfully",
                expenseService.getExpensesByDate(
                        shopId,
                        date
                )
        ));
    }

    // GET EXPENSES BETWEEN DATES

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>>
    getExpensesBetweenDates(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expenses retrieved successfully",
                expenseService.getExpensesBetweenDates(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET EXPENSES BY CATEGORY

    @GetMapping("/category")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>>
    getExpensesByCategory(
            @PathVariable @Positive Long shopId,
            @RequestParam ExpenseCategory category
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Category expenses retrieved successfully",
                expenseService.getExpensesByCategory(
                        shopId,
                        category
                )
        ));
    }

    // GET TOTAL DAILY EXPENSES

    @GetMapping("/total/date")
    public ResponseEntity<ApiResponse<BigDecimal>> getTotalExpensesByDate(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Total daily expenses retrieved successfully",
                expenseService.getTotalExpensesByDate(
                        shopId,
                        date
                )
        ));
    }

    // GET TOTAL EXPENSES BETWEEN DATES

    @GetMapping("/total/date-range")
    public ResponseEntity<ApiResponse<BigDecimal>>
    getTotalExpensesBetweenDates(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Total expenses retrieved successfully",
                expenseService.getTotalExpensesBetweenDates(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET EXPENSE CATEGORY SUMMARY

    @GetMapping("/category-summary")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>>
    getExpenseCategorySummary(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expense category summary retrieved successfully",
                expenseService.getExpenseCategorySummary(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }
}