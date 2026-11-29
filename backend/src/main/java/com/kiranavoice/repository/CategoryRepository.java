package com.kiranavoice.repository;

import com.kiranavoice.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByShopId(Long shopId);

    List<Category> findByShopIdAndActiveTrue(Long shopId);

    Optional<Category> findByShopIdAndNameIgnoreCase(
            Long shopId, String name
    );

    boolean existsByShopIdAndNameIgnoreCase(
            Long shopId, String name
    );
}