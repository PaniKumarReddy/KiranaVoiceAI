package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.ProductRequest;
import com.kiranavoice.dto.response.ProductResponse;

import com.kiranavoice.entity.Category;
import com.kiranavoice.entity.Product;
import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.InventoryMovement;

import com.kiranavoice.enums.InventoryMovementType;

import com.kiranavoice.exception.BadRequestException;
import com.kiranavoice.exception.ResourceNotFoundException;
import com.kiranavoice.exception.DuplicateResourceException;

import com.kiranavoice.repository.CategoryRepository;
import com.kiranavoice.repository.ProductRepository;
import com.kiranavoice.repository.ProductAliasRepository;
import com.kiranavoice.repository.InventoryMovementRepository;

import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.ProductService;

import com.kiranavoice.util.CatalogMapper;
import com.kiranavoice.util.CalculationUtils;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;

    private final CategoryRepository categoryRepository;

    private final ProductAliasRepository productAliasRepository;

    private final InventoryMovementRepository
            inventoryMovementRepository;

    private final SecurityUtils securityUtils;

    // CREATE PRODUCT

    @Override
    public ProductResponse createProduct(
            Long shopId,
            ProductRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        validateProductRequest(request);

        validateBarcode(
                shopId,
                request.getBarcode(),
                null
        );

        Product product = new Product();

        product.setShop(shop);

        applyProductDetails(
                product,
                shopId,
                request
        );

        product.setStockQuantity(
                CalculationUtils.quantity(
                        request.getStockQuantity()
                )
        );

        Product savedProduct =
                productRepository.save(product);

        // RECORD INITIAL STOCK

        if (savedProduct.getStockQuantity().signum() > 0) {

            InventoryMovement movement =
                    new InventoryMovement();

            movement.setShop(shop);
            movement.setProduct(savedProduct);

            movement.setMovementType(
                    InventoryMovementType.INITIAL_STOCK
            );

            movement.setQuantity(
                    savedProduct.getStockQuantity()
            );

            movement.setUnit(
                    savedProduct.getUnit()
            );

            movement.setPreviousStock(
                    BigDecimal.ZERO
            );

            movement.setUpdatedStock(
                    savedProduct.getStockQuantity()
            );

            movement.setPurchasePrice(
                    savedProduct.getPurchasePrice()
            );

            movement.setReason(
                    "Initial stock during product creation"
            );

            movement.setVoiceGenerated(false);

            inventoryMovementRepository.save(movement);
        }

        return mapProduct(savedProduct);
    }

    // GET ALL PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return productRepository
                .findByShopId(shopId)
                .stream()
                .map(this::mapProduct)
                .toList();
    }

    // GET ACTIVE PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getActiveProducts(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return productRepository
                .findByShopIdAndActiveTrue(shopId)
                .stream()
                .map(this::mapProduct)
                .toList();
    }

    // GET PRODUCT BY ID

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(
            Long shopId,
            Long productId
    ) {

        return mapProduct(
                findProduct(shopId, productId)
        );
    }

    // UPDATE PRODUCT

    @Override
    public ProductResponse updateProduct(
            Long shopId,
            Long productId,
            ProductRequest request
    ) {

        Product product =
                findProduct(shopId, productId);

        validateProductRequest(request);

        validateBarcode(
                shopId,
                request.getBarcode(),
                productId
        );

        // STOCK MUST BE UPDATED THROUGH INVENTORY

        if (request.getStockQuantity().compareTo(
                product.getStockQuantity()
        ) != 0) {

            throw new BadRequestException(
                    "Use the inventory module to update stock"
            );
        }

        // PREVENT UNIT CHANGES AFTER STOCK HISTORY EXISTS

        if (product.getUnit() != request.getUnit()
                && !inventoryMovementRepository
                .findByShopIdAndProductIdOrderByCreatedAtDesc(
                        shopId,
                        productId
                ).isEmpty()) {

            throw new BadRequestException(
                    "Product unit cannot be changed after "
                            + "inventory movements have been recorded"
            );
        }

        applyProductDetails(
                product,
                shopId,
                request
        );

        return mapProduct(
                productRepository.save(product)
        );
    }

    // SEARCH PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> searchProducts(
            Long shopId,
            String keyword
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String search =
                ValidationUtils.optionalText(keyword);

        if (search == null) {
            return getActiveProducts(shopId);
        }

        String normalized =
                search.toLowerCase(Locale.ROOT);

        return productRepository
                .findByShopIdAndActiveTrue(shopId)
                .stream()
                .filter(product ->
                        contains(
                                product.getName(),
                                normalized
                        )
                                || contains(
                                product.getBrand(),
                                normalized
                        )
                                || contains(
                                product.getBarcode(),
                                normalized
                        )
                )
                .map(this::mapProduct)
                .toList();
    }

    // GET PRODUCTS BY CATEGORY

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getProductsByCategory(
            Long shopId,
            Long categoryId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        findCategory(shopId, categoryId);

        return productRepository
                .findByShopIdAndCategoryId(
                        shopId,
                        categoryId
                )
                .stream()
                .filter(Product::isActive)
                .map(this::mapProduct)
                .toList();
    }

    // GET PRODUCTS BY BRAND

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getProductsByBrand(
            Long shopId,
            String brand
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String value =
                ValidationUtils.requiredText(
                        brand,
                        "Brand"
                );

        return productRepository
                .findByShopIdAndBrandContainingIgnoreCase(
                        shopId,
                        value
                )
                .stream()
                .filter(Product::isActive)
                .map(this::mapProduct)
                .toList();
    }

    // GET PRODUCTS BY BARCODE

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getProductsByBarcode(
            Long shopId,
            String barcode
    ) {

        securityUtils.getAuthorizedShop(shopId);

        String value =
                ValidationUtils.requiredText(
                        barcode,
                        "Barcode"
                );

        return productRepository
                .findByShopIdAndBarcode(
                        shopId,
                        value
                )
                .stream()
                .filter(Product::isActive)
                .map(this::mapProduct)
                .toList();
    }

    // GET LOW STOCK PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getLowStockProducts(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return productRepository
                .findLowStockProducts(shopId)
                .stream()
                .filter(Product::isActive)
                .map(this::mapProduct)
                .toList();
    }

    // GET OUT OF STOCK PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getOutOfStockProducts(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return productRepository
                .findOutOfStockProducts(shopId)
                .stream()
                .filter(Product::isActive)
                .map(this::mapProduct)
                .toList();
    }

    // UPDATE PRODUCT STATUS

    @Override
    public ProductResponse updateProductStatus(
            Long shopId,
            Long productId,
            boolean active
    ) {

        Product product =
                findProduct(shopId, productId);

        if (active
                && product.getCategory() != null
                && !product.getCategory().isActive()) {

            throw new BadRequestException(
                    "Activate the product category first"
            );
        }

        product.setActive(active);

        return mapProduct(
                productRepository.save(product)
        );
    }

    // DELETE PRODUCT

    @Override
    public void deleteProduct(
            Long shopId,
            Long productId
    ) {

        Product product =
                findProduct(shopId, productId);

        product.setActive(false);

        productRepository.save(product);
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

    // FIND AUTHORIZED CATEGORY

    private Category findCategory(
            Long shopId,
            Long categoryId
    ) {

        return categoryRepository
                .findById(categoryId)
                .filter(category ->
                        category.getShop()
                                .getId()
                                .equals(shopId)
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found"
                        )
                );
    }

    // APPLY PRODUCT DETAILS

    private void applyProductDetails(
            Product product,
            Long shopId,
            ProductRequest request
    ) {

        Category category = null;

        if (request.getCategoryId() != null) {

            category = findCategory(
                    shopId,
                    request.getCategoryId()
            );

            if (!category.isActive()) {

                throw new BadRequestException(
                        "Selected category is inactive"
                );
            }
        }

        product.setCategory(category);

        product.setName(
                ValidationUtils.requiredText(
                        request.getName(),
                        "Product name"
                )
        );

        product.setBrand(
                ValidationUtils.optionalText(
                        request.getBrand()
                )
        );

        product.setDescription(
                ValidationUtils.optionalText(
                        request.getDescription()
                )
        );

        product.setBarcode(
                ValidationUtils.optionalText(
                        request.getBarcode()
                )
        );

        product.setPurchasePrice(
                CalculationUtils.money(
                        request.getPurchasePrice()
                )
        );

        product.setSellingPrice(
                CalculationUtils.money(
                        request.getSellingPrice()
                )
        );

        product.setLowStockThreshold(
                CalculationUtils.quantity(
                        request.getLowStockThreshold()
                )
        );

        product.setUnit(request.getUnit());

        product.setActive(request.isActive());
    }

    // VALIDATE PRODUCT

    private void validateProductRequest(
            ProductRequest request
    ) {

        ValidationUtils.requiredText(
                request.getName(),
                "Product name"
        );

        ValidationUtils.validateNonNegative(
                request.getPurchasePrice(),
                "Purchase price"
        );

        ValidationUtils.validatePositive(
                request.getSellingPrice(),
                "Selling price"
        );

        ValidationUtils.validateNonNegative(
                request.getStockQuantity(),
                "Stock quantity"
        );

        ValidationUtils.validateNonNegative(
                request.getLowStockThreshold(),
                "Low stock threshold"
        );

        ValidationUtils.validateScale(
                request.getPurchasePrice(),
                2,
                "Purchase price"
        );

        ValidationUtils.validateScale(
                request.getSellingPrice(),
                2,
                "Selling price"
        );

        ValidationUtils.validateScale(
                request.getStockQuantity(),
                3,
                "Stock quantity"
        );

        ValidationUtils.validateScale(
                request.getLowStockThreshold(),
                3,
                "Low stock threshold"
        );

        if (request.getUnit() == null) {

            throw new BadRequestException(
                    "Product unit is required"
            );
        }
    }

    // VALIDATE DUPLICATE BARCODE

    private void validateBarcode(
            Long shopId,
            String barcode,
            Long currentProductId
    ) {

        String value =
                ValidationUtils.optionalText(barcode);

        if (value == null) {
            return;
        }

        boolean exists = productRepository
                .findByShopIdAndBarcode(shopId, value)
                .stream()
                .anyMatch(product ->
                        !product.getId()
                                .equals(currentProductId)
                );

        if (exists) {

            throw new DuplicateResourceException(
                    "Barcode is already assigned "
                            + "to another product"
            );
        }
    }

    // MAP PRODUCT WITH ALIASES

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

    // CASE INSENSITIVE SEARCH

    private boolean contains(
            String value,
            String keyword
    ) {

        return value != null
                && value.toLowerCase(Locale.ROOT)
                .contains(keyword);
    }
}