package com.kiranavoice.dto.request;

import com.kiranavoice.enums.Language;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    private String fullName;

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "^[6-9][0-9]{9}$",
            message = "Enter a valid 10-digit Indian mobile number"
    )
    private String phoneNumber;

    @Email(message = "Enter a valid email address")
    @Size(max = 255)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 72,
            message = "Password must contain 8 to 72 characters")
    private String password;

    @NotBlank(message = "Shop name is required")
    @Size(max = 150)
    private String shopName;

    private Language preferredLanguage = Language.ENGLISH;
}