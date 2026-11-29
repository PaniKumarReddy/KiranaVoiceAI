package com.kiranavoice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Phone number or email is required")
    @Size(max = 255)
    private String identifier;

    @NotBlank(message = "Password is required")
    @Size(max = 72)
    private String password;
}