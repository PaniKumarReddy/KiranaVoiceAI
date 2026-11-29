package com.kiranavoice.controller.auth;

import com.kiranavoice.dto.request.LoginRequest;
import com.kiranavoice.dto.request.RegisterRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.AuthResponse;
import com.kiranavoice.dto.response.UserResponse;
import com.kiranavoice.enums.Language;
import com.kiranavoice.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // REGISTER SHOP OWNER

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        AuthResponse response =
                authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Registration successful",
                                response
                        )
                );
    }

    // LOGIN

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Login successful",
                        authService.login(request)
                )
        );
    }

    // GET CURRENT USER

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser() {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "User details retrieved successfully",
                        authService.getCurrentUser()
                )
        );
    }

    // UPDATE PREFERRED LANGUAGE

    @PatchMapping("/language")
    public ResponseEntity<ApiResponse<UserResponse>>
    updatePreferredLanguage(
            @RequestParam Language language
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Preferred language updated successfully",
                        authService.updatePreferredLanguage(
                                language
                        )
                )
        );
    }
}