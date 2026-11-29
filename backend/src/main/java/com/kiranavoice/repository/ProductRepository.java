package com.kiranavoice.repository;

import com.kiranavoice.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByShopId(Long shopId);

    List<Product> findByShopIdAndActiveTrue(Long shopId);

    Optional<Product> findByIdAndShopId(
            Long id, Long shopId
    );

    List<Product> findByShopIdAndNameIgnoreCase(
            Long shopId, String name
    );

    List<Product> findByShopIdAndNameContainingIgnoreCase(
            Long shopId, String name
    );

    List<Product> findByShopIdAndCategoryId(
            Long shopId, Long categoryId
    );

    List<Product> findByShopIdAndBrandContainingIgnoreCase(
            Long shopId, String brand
    );

    List<Product> findByShopIdAndBarcode(
            Long shopId, String barcode
    );

    long countByShopIdAndActiveTrue(Long shopId);

    @Query("""
            SELECT p FROM Product p
            WHERE p.shop.id = :shopId
            AND p.active = true
            AND p.stockQuantity <= p.lowStockThreshold
            ORDER BY p.stockQuantity ASC
            """)
    List<Product> findLowStockProducts(
            @Param("shopId") Long shopId
    );

    @Query("""
            SELECT p FROM Product p
            WHERE p.shop.id = :shopId
            AND p.active = true
            AND p.stockQuantity <= 0
            """)
    List<Product> findOutOfStockProducts(
            @Param("shopId") Long shopId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p FROM Product p
            WHERE p.id = :productId
            AND p.shop.id = :shopId
            """)
    Optional<Product> findProductForUpdate(
            @Param("productId") Long productId,
            @Param("shopId") Long shopId
    );
}