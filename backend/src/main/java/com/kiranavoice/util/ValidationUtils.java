package com.kiranavoice.util;

import com.kiranavoice.exception.BadRequestException;

import java.math.BigDecimal;
import java.time.LocalDate;

public final class ValidationUtils {

    private ValidationUtils() {
    }

    public static String requiredText(
            String value,
            String fieldName
    ) {

        if (value == null || value.isBlank()) {
            throw new BadRequestException(
                    fieldName + " is required"
            );
        }

        return value.trim();
    }

    public static String optionalText(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    public static void validatePositive(
            BigDecimal value,
            String fieldName
    ) {

        if (value == null || value.signum() <= 0) {

            throw new BadRequestException(
                    fieldName + " must be greater than zero"
            );
        }
    }

    public static void validateNonNegative(
            BigDecimal value,
            String fieldName
    ) {

        if (value == null || value.signum() < 0) {

            throw new BadRequestException(
                    fieldName + " cannot be negative"
            );
        }
    }

    public static void validateDateRange(
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate == null || endDate == null) {

            throw new BadRequestException(
                    "Start date and end date are required"
            );
        }

        if (startDate.isAfter(endDate)) {

            throw new BadRequestException(
                    "Start date cannot be after end date"
            );
        }
    }

    public static void validateId(
            Long id,
            String fieldName
    ) {

        if (id == null || id <= 0) {

            throw new BadRequestException(
                    "Invalid " + fieldName
            );
        }
    }

    public static void validateScale(
            BigDecimal value,
            int maximumScale,
            String fieldName
    ) {

        if (value != null
                && value.stripTrailingZeros().scale()
                > maximumScale) {

            throw new BadRequestException(
                    fieldName + " supports a maximum of "
                            + maximumScale + " decimal places"
            );
        }
    }
}