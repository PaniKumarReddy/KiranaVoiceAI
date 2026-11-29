package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.ProductAliasRequest;

import com.kiranavoice.dto.response.ProductAliasResponse;
import com.kiranavoice.dto.response.ProductResponse;

import com.kiranavoice.entity.Product;
import com.kiranavoice.entity.ProductAlias;

import com.kiranavoice.enums.Language;

import com.kiranavoice.exception.BadRequestException;
import com.kiranavoice.exception.DuplicateResourceException;
import com.kiranavoice.exception.ResourceNotFoundException;

import com.kiranavoice.repository.ProductRepository;
import com.kiranavoice.repository.ProductAliasRepository;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.ProductAliasService;

import com.kiranavoice.util.CatalogMapper;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductAliasServiceImpl
        implements ProductAliasService {

    private final ProductAliasRepository
            productAliasRepository;

    private final ProductRepository productRepository;

    private final SecurityUtils securityUtils;

    // ADD PRODUCT ALIAS

    @Override
    public ProductAliasResponse addAlias(
            Long shopId,
            ProductAliasRequest request
    ) {

        Product product = findProduct(
                shopId,
                request.getProductId()
        );

        if (!product.isActive()) {

            throw new BadRequestException(
                    "Cannot add alias to an inactive product"
            );
        }

        String aliasName = normalizeAlias(
                request.getAliasName()
        );

        Language language = request.getLanguage();

        validateLanguage(language);

        validateDuplicateAlias(
                product.getId(),
                aliasName,
                language,
                null
        );

        ProductAlias alias = new ProductAlias();

        alias.setProduct(product);
        alias.setAliasName(aliasName);
        alias.setLanguage(language);

        return CatalogMapper.toAliasResponse(
                productAliasRepository.save(alias)
        );
    }

    // GET PRODUCT ALIASES

    @Override
    @Transactional(readOnly = true)
    public List<ProductAliasResponse> getProductAliases(
            Long shopId,
            Long productId
    ) {

        findProduct(shopId, productId);

        return productAliasRepository
                .findByProductId(productId)
                .stream()
                .map(CatalogMapper::toAliasResponse)
                .toList();
    }

    // GET ALIASES BY LANGUAGE

    @Override
    @Transactional(readOnly = true)
    public List<ProductAliasResponse> getAliasesByLanguage(
            Long shopId,
            Long productId,
            Language language
    ) {

        findProduct(shopId, productId);

        validateLanguage(language);

        return productAliasRepository
                .findByProductIdAndLanguage(
                        productId,
                        language
                )
                .stream()
                .map(CatalogMapper::toAliasResponse)
                .toList();
    }

    // UPDATE PRODUCT ALIAS

    @Override
    public ProductAliasResponse updateAlias(
            Long shopId,
            Long aliasId,
            ProductAliasRequest request
    ) {

        ProductAlias alias =
                findAlias(shopId, aliasId);

        Product product = findProduct(
                shopId,
                request.getProductId()
        );

        if (!product.isActive()) {

            throw new BadRequestException(
                    "Selected product is inactive"
            );
        }

        String aliasName =
                normalizeAlias(request.getAliasName());

        Language language =
                request.getLanguage();

        validateLanguage(language);

        validateDuplicateAlias(
                product.getId(),
                aliasName,
                language,
                aliasId
        );

        alias.setProduct(product);
        alias.setAliasName(aliasName);
        alias.setLanguage(language);

        return CatalogMapper.toAliasResponse(
                productAliasRepository.save(alias)
        );
    }

    // DELETE PRODUCT ALIAS

    @Override
    public void deleteAlias(
            Long shopId,
            Long aliasId
    ) {

        ProductAlias alias =
                findAlias(shopId, aliasId);

        productAliasRepository.delete(alias);
    }

    // FIND PRODUCT USING SPOKEN NAME

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> findProductsBySpokenName(
            Long shopId,
            String spokenName,
            Language language
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String name = normalizeAlias(spokenName);

        String normalizedName =
                normalizeForComparison(name);

        Map<Long, Product> exactMatches =
                new LinkedHashMap<>();

        Map<Long, Product> partialMatches =
                new LinkedHashMap<>();

        List<Product> products = productRepository
                .findByShopIdAndActiveTrue(shopId);

        for (Product product : products) {

            String productName =
                    normalizeForComparison(
                            product.getName()
                    );

            if (productName.equals(normalizedName)) {

                exactMatches.put(
                        product.getId(),
                        product
                );

            } else if (
                    productName.contains(normalizedName)
            ) {

                partialMatches.put(
                        product.getId(),
                        product
                );
            }

            List<ProductAlias> aliases =
                    productAliasRepository
                            .findByProductId(
                                    product.getId()
                            );

            for (ProductAlias alias : aliases) {

                String aliasName =
                        normalizeForComparison(
                                alias.getAliasName()
                        );

                // SEARCH ALL LANGUAGES TO SUPPORT
                // MIXED-LANGUAGE VOICE COMMANDS

                if (aliasName.equals(normalizedName)) {

                    exactMatches.put(
                            product.getId(),
                            product
                    );

                } else if (
                        aliasName.contains(normalizedName)
                ) {

                    partialMatches.put(
                            product.getId(),
                            product
                    );
                }
            }
        }

        Map<Long, Product> results =
                exactMatches.isEmpty()
                        ? partialMatches
                        : exactMatches;

        return results.values()
                .stream()
                .map(this::mapProduct)
                .toList();
    }

    // FIND AUTHORIZED PRODUCT

    private Product findProduct(
            Long shopId,
            Long productId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                productId,
                "product ID"
        );

        return productRepository
                .findByIdAndShopId(
                        productId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );
    }

    // FIND AUTHORIZED ALIAS

    private ProductAlias findAlias(
            Long shopId,
            Long aliasId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                aliasId,
                "alias ID"
        );

        return productAliasRepository
                .findById(aliasId)
                .filter(alias ->
                        alias.getProduct()
                                .getShop()
                                .getId()
                                .equals(shopId)
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product alias not found"
                        )
                );
    }

    // VALIDATE DUPLICATE ALIAS

    private void validateDuplicateAlias(
            Long productId,
            String aliasName,
            Language language,
            Long currentAliasId
    ) {

        String normalized =
                normalizeForComparison(aliasName);

        boolean exists =
                productAliasRepository
                        .findByProductIdAndLanguage(
                                productId,
                                language
                        )
                        .stream()
                        .anyMatch(alias ->
                                !alias.getId()
                                        .equals(currentAliasId)
                                        && normalizeForComparison(
                                        alias.getAliasName()
                                ).equals(normalized)
                        );

        if (exists) {

            throw new DuplicateResourceException(
                    "This product alias already exists"
            );
        }
    }

    // VALIDATE LANGUAGE

    private void validateLanguage(Language language) {

        if (language == null) {

            throw new BadRequestException(
                    "Alias language is required"
            );
        }
    }

    // NORMALIZE ALIAS

    private String normalizeAlias(String value) {

        String text =
                ValidationUtils.requiredText(
                        value,
                        "Product alias"
                );

        return Normalizer.normalize(
                text,
                Normalizer.Form.NFC
        ).replaceAll("(?U)\\s+", " ").trim();
    }

    // NORMALIZE FOR SEARCH

    private String normalizeForComparison(
            String value
    ) {

        if (value == null) {
            return "";
        }

        return Normalizer.normalize(
                        value,
                        Normalizer.Form.NFC
                )
                .toLowerCase(Locale.ROOT)
                .replaceAll("(?U)\\s+", " ")
                .trim();
    }

    // MAP PRODUCT

    private ProductResponse mapProduct(
            Product product
    ) {

        return CatalogMapper.toProductResponse(
                product,
                productAliasRepository
                        .findByProductId(product.getId())
                        .stream()
                        .map(CatalogMapper::toAliasResponse)
                        .toList()
        );
    }
}