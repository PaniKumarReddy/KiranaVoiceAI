package com.kiranavoice.repository;

import com.kiranavoice.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Long> {

    List<Shop> findByOwnerId(Long ownerId);

    List<Shop> findByOwnerIdAndActiveTrue(Long ownerId);

    Optional<Shop> findByIdAndOwnerId(
            Long id, Long ownerId
    );

    List<Shop> findByShopNameContainingIgnoreCase(
            String shopName
    );

    boolean existsByOwnerIdAndShopNameIgnoreCase(
            Long ownerId, String shopName
    );
}