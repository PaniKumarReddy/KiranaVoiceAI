package com.kiranavoice.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ShopRequest {

    @NotBlank(message = "Shop name is required")
    @Size(max = 150)
    private String shopName;

    @Pattern(
            regexp = "^$|^[6-9][0-9]{9}$",
            message = "Enter a valid mobile number"
    )
    private String phoneNumber;

    @Size(max = 255)
    private String address;

    @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String state;

    @Pattern(
            regexp = "^$|^[1-9][0-9]{5}$",
            message = "Enter a valid pincode"
    )
    private String pincode;

    @Size(max = 15)
    private String gstNumber;
}