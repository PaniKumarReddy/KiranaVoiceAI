package com.kiranavoice.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopResponse {

    private Long id;

    private Long ownerId;

    private String shopName;

    private String phoneNumber;

    private String address;

    private String city;

    private String state;

    private String pincode;

    private String gstNumber;

    private boolean active;

    private LocalDateTime createdAt;
}