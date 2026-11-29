package com.kiranavoice.util;

import com.kiranavoice.entity.User;
import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.Category;

import com.kiranavoice.dto.response.UserResponse;
import com.kiranavoice.dto.response.ShopResponse;
import com.kiranavoice.dto.response.CategoryResponse;

public final class EntityMapper {

    private EntityMapper() {
    }

    // USER MAPPER

    public static UserResponse toUserResponse(User user) {

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .phoneNumber(user.getPhoneNumber())
                .email(user.getEmail())
                .preferredLanguage(
                        user.getPreferredLanguage()
                )
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }

    // SHOP MAPPER

    public static ShopResponse toShopResponse(Shop shop) {

        return ShopResponse.builder()
                .id(shop.getId())
                .ownerId(shop.getOwner().getId())
                .shopName(shop.getShopName())
                .phoneNumber(shop.getPhoneNumber())
                .address(shop.getAddress())
                .city(shop.getCity())
                .state(shop.getState())
                .pincode(shop.getPincode())
                .gstNumber(shop.getGstNumber())
                .active(shop.isActive())
                .createdAt(shop.getCreatedAt())
                .build();
    }

    // CATEGORY MAPPER

    public static CategoryResponse toCategoryResponse(
            Category category
    ) {

        return CategoryResponse.builder()
                .id(category.getId())
                .shopId(category.getShop().getId())
                .name(category.getName())
                .description(category.getDescription())
                .active(category.isActive())
                .build();
    }
}