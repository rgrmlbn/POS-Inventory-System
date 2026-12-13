package com.spring.backend.module.product.category.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;
import com.spring.backend.module.exception.products.category.DuplicateCategoryException;
import com.spring.backend.module.product.category.dto.request.CategoryCreateRequest;
import com.spring.backend.module.product.category.dto.request.CategoryUpdateRequest;
import com.spring.backend.module.product.category.dto.response.CategoryResponse;
import com.spring.backend.module.product.category.entity.CategoryEntity;
import com.spring.backend.module.product.category.mapper.CategoryMapper;
import com.spring.backend.module.product.category.repository.CategoryRepository;
import com.spring.backend.module.product.category.service.interfaces.CategoryService;
import com.spring.backend.module.product.product.entity.ProductEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryMapper categoryMapper;
    private final CategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "categoryAll")
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(categoryMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CategoryResponse> getAllCategoriesByCategoryName(
            String categoryName,
            int page,
            int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<CategoryEntity> categories;

        if (categoryName == null || categoryName.isBlank()) {
            categories = categoryRepository.findAll(pageable);
        } else {
            categories = categoryRepository
                    .findAllByCategoryNameContainingIgnoreCase(
                            categoryName.trim(),
                            pageable
                    );
        }

        return categories.map(CategoryEntity -> categoryMapper.toResponse(CategoryEntity));
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "category", key = "#id")
    public CategoryResponse getCategoryById(Long id) {

        CategoryEntity category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category"));

        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "categoryAll", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public CategoryResponse createCategory(CategoryCreateRequest request) {

        if (categoryRepository.existsByCategoryName(request.getCategoryName())) {
            throw new DuplicateCategoryException();
        }

        CategoryEntity category = categoryMapper.toEntity(request);

        CategoryEntity savedCategory = categoryRepository.save(category);

        return categoryMapper.toResponse(savedCategory);
    }

    @Override
    @Transactional
    @Caching(
            put = @CachePut(value = "category", key = "#id"),
            evict = {
                    @CacheEvict(cacheNames = "categoryAll", allEntries = true),
                    @CacheEvict(cacheNames = "product", allEntries = true),
                    @CacheEvict(cacheNames = "productAll", allEntries = true),
                    @CacheEvict(cacheNames = "outOfStockProducts", allEntries = true),
                    @CacheEvict(cacheNames = "inventory", allEntries = true),
                    @CacheEvict(cacheNames = "inventoryAll", allEntries = true),
                    @CacheEvict(cacheNames = "dataDashboard", allEntries = true)
            }
    )
    public CategoryResponse updateCategoryById(Long id, CategoryUpdateRequest request) {

        CategoryEntity category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category"));

        if (request.getCategoryName() != null && !request.getCategoryName().isBlank()) {

            // Only check for duplicates when the name actually changes
            if (!request.getCategoryName().equals(category.getCategoryName())
                    && categoryRepository.existsByCategoryName(request.getCategoryName())) {
                throw new DuplicateCategoryException();
            }

            category.setCategoryName(request.getCategoryName());
        }

        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "category", key = "#id"),
            @CacheEvict(cacheNames = "categoryAll", allEntries = true),
            @CacheEvict(cacheNames = "product", allEntries = true),
            @CacheEvict(cacheNames = "productAll", allEntries = true),
            @CacheEvict(cacheNames = "outOfStockProducts", allEntries = true),
            @CacheEvict(cacheNames = "inventory", allEntries = true),
            @CacheEvict(cacheNames = "inventoryAll", allEntries = true),
            @CacheEvict(cacheNames = "dataDashboard", allEntries = true)
    })
    public void deleteCategoryById(Long id) {

        CategoryEntity category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category"));

        categoryRepository.delete(category);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(cacheNames = "category", allEntries = true),
            @CacheEvict(cacheNames = "categoryAll", allEntries = true),
            @CacheEvict(cacheNames = "product", allEntries = true),
            @CacheEvict(cacheNames = "productAll", allEntries = true),
            @CacheEvict(cacheNames = "outOfStockProducts", allEntries = true),
            @CacheEvict(cacheNames = "inventory", allEntries = true),
            @CacheEvict(cacheNames = "inventoryAll", allEntries = true),
            @CacheEvict(cacheNames = "dataDashboard", allEntries = true)
    })
    public void deleteAllCategories() {
        categoryRepository.deleteAll();
    }
}
