package com.kiranavoice.service;

import com.kiranavoice.dto.request.ProductAliasRequest;

import com.kiranavoice.dto.response.ProductAliasResponse;
import com.kiranavoice.dto.response.ProductResponse;

import com.kiranavoice.enums.Language;

import java.util.List;

public interface ProductAliasService {

    // ADD PRODUCT ALIAS

    ProductAliasResponse addAlias(
            Long shopId,
            ProductAliasRequest request
    );

    // GET ALL ALIASES OF PRODUCT

    List<ProductAliasResponse> getProductAliases(
            Long shopId,
            Long productId
    );

    // GET ALIASES BY LANGUAGE

    List<ProductAliasResponse> getAliasesByLanguage(
            Long shopId,
            Long productId,
            Language language
    );

    // UPDATE PRODUCT ALIAS

    ProductAliasResponse updateAlias(
            Long shopId,
            Long aliasId,
            ProductAliasRequest request
    );

    // DELETE PRODUCT ALIAS

    void deleteAlias(
            Long shopId,
            Long aliasId
    );

    // FIND PRODUCT USING SPOKEN NAME

    List<ProductResponse> findProductsBySpokenName(
            Long shopId,
            String spokenName,
            Language language
    );
}