package com.kiranavoice.service;

import com.kiranavoice.dto.request.LoginRequest;
import com.kiranavoice.dto.request.RegisterRequest;

import com.kiranavoice.dto.response.AuthResponse;
import com.kiranavoice.dto.response.UserResponse;

import com.kiranavoice.enums.Language;

public interface AuthService {

    // REGISTER SHOP OWNER

    AuthResponse register(
            RegisterRequest request
    );

    // LOGIN SHOP OWNER

    AuthResponse login(
            LoginRequest request
    );

    // GET CURRENT LOGGED-IN USER

    UserResponse getCurrentUser();

    // UPDATE PREFERRED LANGUAGE

    UserResponse updatePreferredLanguage(
            Language language
    );
}