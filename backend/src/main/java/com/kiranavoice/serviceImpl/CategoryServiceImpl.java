package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.CategoryRequest;
import com.kiranavoice.dto.response.CategoryResponse;

import com.kiranavoice.entity.Category;
import com.kiranavoice.entity.Shop;

import com.kiranavoice.exception.DuplicateResourceException;
import com.kiranavoice.exception.ResourceNotFoundException;

import com.kiranavoice.repository.CategoryRepository;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.CategoryService;

import com.kiranavoice.util.EntityMapper;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    private final SecurityUtils securityUtils;

    // CREATE CATEGORY

    @Override
    public CategoryResponse createCategory(
            Long shopId,
            CategoryRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        String name =
                ValidationUtils.requiredText(
                        request.getName(),
                        "Category name"
                );

        if (categoryRepository
                .existsByShopIdAndNameIgnoreCase(
                        shopId,
                        name
                )) {

            throw new DuplicateResourceException(
                    "Category already exists: " + name
            );
        }

        Category category = new Category();

        category.setShop(shop);
        category.setName(name);

        category.setDescription(
                ValidationUtils.optionalText(
                        request.getDescription()
                )
        );

        category.setActive(request.isActive());

        return EntityMapper.toCategoryResponse(
                categoryRepository.save(category)
        );
    }

    // GET ALL CATEGORIES

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return categoryRepository
                .findByShopId(shopId)
                .stream()
                .map(EntityMapper::toCategoryResponse)
                .toList();
    }

    // GET ACTIVE CATEGORIES

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getActiveCategories(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return categoryRepository
                .findByShopIdAndActiveTrue(shopId)
                .stream()
                .map(EntityMapper::toCategoryResponse)
                .toList();
    }

    // GET CATEGORY BY ID

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(
            Long shopId,
            Long categoryId
    ) {

        return EntityMapper.toCategoryResponse(
                findCategory(shopId, categoryId)
        );
    }

    // UPDATE CATEGORY

    @Override
    public CategoryResponse updateCategory(
            Long shopId,
            Long categoryId,
            CategoryRequest request
    ) {

        Category category =
                findCategory(shopId, categoryId);

        String name =
                ValidationUtils.requiredText(
                        request.getName(),
                        "Category name"
                );

        if (!category.getName().equalsIgnoreCase(name)
                && categoryRepository
                .existsByShopIdAndNameIgnoreCase(
                        shopId,
                        name
                )) {

            throw new DuplicateResourceException(
                    "Category already exists: " + name
            );
        }

        category.setName(name);

        category.setDescription(
                ValidationUtils.optionalText(
                        request.getDescription()
                )
        );

        category.setActive(request.isActive());

        return EntityMapper.toCategoryResponse(
                categoryRepository.save(category)
        );
    }

    // UPDATE CATEGORY STATUS

    @Override
    public CategoryResponse updateCategoryStatus(
            Long shopId,
            Long categoryId,
            boolean active
    ) {

        Category category =
                findCategory(shopId, categoryId);

        category.setActive(active);

        return EntityMapper.toCategoryResponse(
                categoryRepository.save(category)
        );
    }

    // DELETE CATEGORY

    @Override
    public void deleteCategory(
            Long shopId,
            Long categoryId
    ) {

        Category category =
                findCategory(shopId, categoryId);

        category.setActive(false);

        categoryRepository.save(category);
    }

    // FIND AUTHORIZED CATEGORY

    private Category findCategory(
            Long shopId,
            Long categoryId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                categoryId,
                "category ID"
        );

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
}