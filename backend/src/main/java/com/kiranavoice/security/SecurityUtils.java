package com.kiranavoice.security;

import com.kiranavoice.entity.Shop;
import com.kiranavoice.exception.ResourceNotFoundException;
import com.kiranavoice.exception.UnauthorizedException;
import com.kiranavoice.repository.ShopRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
public class SecurityUtils {

    private final ShopRepository shopRepository;

    // GET CURRENT AUTHENTICATED USER

    public CustomUserDetails getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal()
                instanceof CustomUserDetails)) {

            throw new UnauthorizedException(
                    "Authentication is required"
            );
        }

        return (CustomUserDetails)
                authentication.getPrincipal();
    }

    // GET CURRENT USER ID

    public Long getCurrentUserId() {

        return getCurrentUser()
                .getUserId();
    }

    // GET CURRENT USER PHONE NUMBER

    public String getCurrentUserPhoneNumber() {

        return getCurrentUser()
                .getPhoneNumber();
    }

    // GET CURRENT USER NAME

    public String getCurrentUserName() {

        return getCurrentUser()
                .getFullName();
    }

    // GET AUTHORIZED SHOP

    @Transactional(readOnly = true)
    public Shop getAuthorizedShop(Long shopId) {

        Long userId = getCurrentUserId();

        Shop shop = shopRepository
                .findByIdAndOwnerId(
                        shopId,
                        userId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Shop not found or unavailable"
                        )
                );

        if (!shop.isActive()) {

            throw new ResourceNotFoundException(
                    "Shop not found or unavailable"
            );
        }

        return shop;
    }

    // GET ALL ACTIVE SHOPS OF CURRENT USER

    @Transactional(readOnly = true)
    public List<Shop> getCurrentUserShops() {

        return shopRepository
                .findByOwnerIdAndActiveTrue(
                        getCurrentUserId()
                );
    }

    // GET DEFAULT SHOP

    @Transactional(readOnly = true)
    public Shop getDefaultShop() {

        List<Shop> shops = getCurrentUserShops();

        if (shops.isEmpty()) {

            throw new ResourceNotFoundException(
                    "No active shop found for the current user"
            );
        }

        return shops.stream()
                .min(
                        java.util.Comparator.comparing(
                                Shop::getId
                        )
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No active shop found"
                        )
                );
    }

    // CHECK SHOP OWNERSHIP

    @Transactional(readOnly = true)
    public boolean hasShopAccess(Long shopId) {

        return shopRepository
                .findByIdAndOwnerId(
                        shopId,
                        getCurrentUserId()
                )
                .map(Shop::isActive)
                .orElse(false);
    }
}