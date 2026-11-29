package com.kiranavoice.repository;

import com.kiranavoice.entity.ProductAlias;
import com.kiranavoice.enums.Language;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductAliasRepository
        extends JpaRepository<ProductAlias, Long> {

    List<ProductAlias> findByProductId(Long productId);

    List<ProductAlias> findByProductIdAndLanguage(
            Long productId, Language language
    );

    boolean existsByProductIdAndAliasNameIgnoreCaseAndLanguage(
            Long productId,
            String aliasName,
            Language language
    );

    @Query("""
            SELECT a FROM ProductAlias a
            WHERE a.product.shop.id = :shopId
            AND a.product.active = true
            AND LOWER(a.aliasName) = LOWER(:aliasName)
            """)
    List<ProductAlias> findMatchingAliases(
            @Param("shopId") Long shopId,
            @Param("aliasName") String aliasName
    );

    @Query("""
            SELECT a FROM ProductAlias a
            WHERE a.product.shop.id = :shopId
            AND a.product.active = true
            AND a.language = :language
            AND LOWER(a.aliasName) = LOWER(:aliasName)
            """)
    List<ProductAlias> findMatchingAliasesByLanguage(
            @Param("shopId") Long shopId,
            @Param("aliasName") String aliasName,
            @Param("language") Language language
    );
}