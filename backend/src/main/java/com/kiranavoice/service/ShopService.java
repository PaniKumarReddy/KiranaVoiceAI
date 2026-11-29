package com.kiranavoice.service;

import com.kiranavoice.dto.request.ShopRequest;
import com.kiranavoice.dto.response.ShopResponse;

import java.util.List;

public interface ShopService {

    // CREATE NEW SHOP

    ShopResponse createShop(
            ShopRequest request
    );

    // GET ALL SHOPS OF CURRENT OWNER

    List<ShopResponse> getMyShops();

    // GET SHOP BY ID

    ShopResponse getShopById(
            Long shopId
    );

    // GET DEFAULT SHOP

    ShopResponse getDefaultShop();

    // UPDATE SHOP DETAILS

    ShopResponse updateShop(
            Long shopId,
            ShopRequest request
    );

    // DEACTIVATE SHOP

    void deactivateShop(
            Long shopId
    );
}