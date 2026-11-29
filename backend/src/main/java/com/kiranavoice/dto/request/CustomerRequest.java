package com.kiranavoice.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CustomerRequest {

    @NotBlank(message = "Customer name is required")
    @Size(max = 150)
    private String name;

    @Pattern(
            regexp = "^$|^[6-9][0-9]{9}$",
            message = "Enter a valid mobile number"
    )
    private String phoneNumber;

    @Email(message = "Enter a valid email address")
    @Size(max = 255)
    private String email;

    @Size(max = 255)
    private String address;

    @Size(max = 255)
    private String notes;

    private boolean active = true;
}