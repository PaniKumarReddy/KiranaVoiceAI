package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.LoginRequest;
import com.kiranavoice.dto.request.RegisterRequest;

import com.kiranavoice.dto.response.AuthResponse;
import com.kiranavoice.dto.response.ShopResponse;
import com.kiranavoice.dto.response.UserResponse;

import com.kiranavoice.entity.User;
import com.kiranavoice.entity.Shop;

import com.kiranavoice.enums.Language;

import com.kiranavoice.exception.BadRequestException;
import com.kiranavoice.exception.DuplicateResourceException;
import com.kiranavoice.exception.ResourceNotFoundException;

import com.kiranavoice.repository.UserRepository;
import com.kiranavoice.repository.ShopRepository;

import com.kiranavoice.security.CustomUserDetails;
import com.kiranavoice.security.JwtService;
import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.AuthService;

import com.kiranavoice.util.EntityMapper;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;

    private final ShopRepository shopRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;

    private final SecurityUtils securityUtils;

    // REGISTER SHOP OWNER

    @Override
    public AuthResponse register(RegisterRequest request) {

        String fullName = ValidationUtils.requiredText(
                request.getFullName(),
                "Full name"
        );

        String phoneNumber = ValidationUtils.requiredText(
                request.getPhoneNumber(),
                "Phone number"
        );

        String shopName = ValidationUtils.requiredText(
                request.getShopName(),
                "Shop name"
        );

        String email = ValidationUtils.optionalText(
                request.getEmail()
        );

        if (email != null) {
            email = email.toLowerCase(Locale.ROOT);
        }

        String password = request.getPassword();

        if (!phoneNumber.matches("[6-9][0-9]{9}")) {

            throw new BadRequestException(
                    "Enter a valid Indian mobile number"
            );
        }

        if (password == null || password.length() < 8) {

            throw new BadRequestException(
                    "Password must contain at least 8 characters"
            );
        }

        if (password.getBytes(StandardCharsets.UTF_8)
                .length > 72) {

            throw new BadRequestException(
                    "Password cannot exceed 72 UTF-8 bytes"
            );
        }

        if (userRepository.existsByPhoneNumber(
                phoneNumber
        )) {

            throw new DuplicateResourceException(
                    "Mobile number is already registered"
            );
        }

        if (email != null
                && userRepository.existsByEmailIgnoreCase(
                email
        )) {

            throw new DuplicateResourceException(
                    "Email address is already registered"
            );
        }

        Language language =
                request.getPreferredLanguage() == null
                        ? Language.ENGLISH
                        : request.getPreferredLanguage();

        User user = new User();

        user.setFullName(fullName);
        user.setPhoneNumber(phoneNumber);
        user.setEmail(email);

        user.setPassword(
                passwordEncoder.encode(password)
        );

        user.setPreferredLanguage(language);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        // CREATE FIRST SHOP

        Shop shop = new Shop();

        shop.setOwner(savedUser);
        shop.setShopName(shopName);
        shop.setPhoneNumber(phoneNumber);
        shop.setActive(true);

        Shop savedShop = shopRepository.save(shop);

        // GENERATE JWT TOKEN

        CustomUserDetails userDetails =
                new CustomUserDetails(savedUser);

        String token = jwtService.generateToken(
                userDetails
        );

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(
                        jwtService.getExpirationSeconds()
                )
                .user(
                        EntityMapper.toUserResponse(
                                savedUser
                        )
                )
                .shops(
                        List.of(
                                EntityMapper.toShopResponse(
                                        savedShop
                                )
                        )
                )
                .build();
    }

    // LOGIN SHOP OWNER

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        String identifier =
                ValidationUtils.requiredText(
                        request.getIdentifier(),
                        "Email or mobile number"
                );

        if (request.getPassword() == null
                || request.getPassword().isBlank()
                || request.getPassword()
                .getBytes(StandardCharsets.UTF_8)
                .length > 72) {

            throw new BadRequestException(
                    "Invalid password"
            );
        }

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                identifier,
                                request.getPassword()
                        )
                );

        CustomUserDetails userDetails =
                (CustomUserDetails)
                        authentication.getPrincipal();

        User user = userRepository
                .findById(userDetails.getUserId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        List<ShopResponse> shops = shopRepository
                .findByOwnerIdAndActiveTrue(
                        user.getId()
                )
                .stream()
                .map(EntityMapper::toShopResponse)
                .toList();

        String token = jwtService.generateToken(
                userDetails
        );

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(
                        jwtService.getExpirationSeconds()
                )
                .user(
                        EntityMapper.toUserResponse(user)
                )
                .shops(shops)
                .build();
    }

    // GET CURRENT USER

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {

        Long userId = securityUtils.getCurrentUserId();

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return EntityMapper.toUserResponse(user);
    }

    // UPDATE PREFERRED LANGUAGE

    @Override
    public UserResponse updatePreferredLanguage(
            Language language
    ) {

        if (language == null) {

            throw new BadRequestException(
                    "Preferred language is required"
            );
        }

        User user = userRepository
                .findById(
                        securityUtils.getCurrentUserId()
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        user.setPreferredLanguage(language);

        return EntityMapper.toUserResponse(
                userRepository.save(user)
        );
    }
}