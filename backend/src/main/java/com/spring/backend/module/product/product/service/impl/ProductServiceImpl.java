package com.spring.backend.module.product.product.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;
import com.spring.backend.module.exception.products.products.CloudinaryOperationException;
import com.spring.backend.module.exception.products.products.DuplicateProductException;
import com.spring.backend.module.product.category.entity.CategoryEntity;
import com.spring.backend.module.product.category.repository.CategoryRepository;
import com.spring.backend.module.product.inventory.service.interfaces.InventoryService;
import com.spring.backend.module.product.product.dto.request.ProductCreateRequest;
import com.spring.backend.module.product.product.dto.request.ProductUpdateRequest;
import com.spring.backend.module.product.product.dto.response.ProductDetailedResponse;
import com.spring.backend.module.product.product.dto.response.ProductResponse;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.product.mapper.ProductMapper;
import com.spring.backend.module.product.product.repository.ProductRepository;
import com.spring.backend.module.product.product.service.interfaces.ProductService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;
    private final InventoryService inventoryService;
    private final CloudinaryImageService cloudinaryImageService;

    @Override
    @Transactional(readOnly = true)
    public Long getProductCount() {
        return productRepository.count();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getProductCountsByCategory() {
        Map<String, Long> counts = new HashMap<>();

        for (ProductEntity product : productRepository.findAll()) {
            String categoryName = product.getCategory().getCategoryName();

            if (counts.containsKey(categoryName)) {
                counts.put(categoryName, counts.get(categoryName) + 1);
            } else {
                counts.put(categoryName, 1L);
            }
        }

        return counts;
    }

    @Override
    @Cacheable(value = "outOfStockProducts")
    public List<ProductResponse> getAllOutOfStockProducts() {
        return productRepository.findAllOutOfStock().stream()
                .map(ProductEntity -> productMapper.toResponse(ProductEntity))
                .toList();
    }

    @Override
    @Cacheable(value = "productAll")
    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(ProductEntity -> productMapper.toResponse(ProductEntity))
                .collect(Collectors.toList());

    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProductsByProductName(
            String productName,
            int page,
            int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<ProductEntity> products;

        if (productName == null || productName.isBlank()) {
            products = productRepository.findAll(pageable);
        } else {
            products = productRepository
                    .findAllByProductNameContainingIgnoreCase(
                            productName.trim(),
                            pageable
                    );
        }

        return products.map(ProductEntity -> productMapper.toResponse(ProductEntity));
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "product", key = "#id")
    public ProductDetailedResponse getProductById(Long id) {

        ProductEntity product = productRepository.findProductById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product"));

        return productMapper.toDetailedResponse(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProductBySku(String sku, int page, int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<ProductEntity> product = productRepository.findAllBySkuContainingIgnoreCase(sku, pageable);

        return product.map(ProductEntity -> productMapper.toResponse(ProductEntity));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProductsByCategoryId(Long categoryId, int page, int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<ProductEntity> product = productRepository.findAllByCategoryId(categoryId, pageable);

        return product.map(ProductEntity -> productMapper.toResponse(ProductEntity));
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "productAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public ProductResponse createProduct(ProductCreateRequest request) {

        CategoryEntity category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category"));

        ProductEntity product = productMapper.toEntity(request, category);

        ProductEntity savedProduct = productRepository.save(product);

        inventoryService.createInventory(savedProduct);

        return productMapper.toResponse(savedProduct);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "product", key = "#id"),
            @CacheEvict(value = "productAll", allEntries = true),
            @CacheEvict(value = "inventory", allEntries = true),
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "purchase", allEntries = true),
            @CacheEvict(value = "purchaseAll", allEntries = true),
            @CacheEvict(value = "sale", allEntries = true),
            @CacheEvict(value = "saleAll", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public ProductDetailedResponse updateProductById(Long id, ProductUpdateRequest update) {

        ProductEntity product = productRepository.findProductById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product"));

        if (update.getProductName() != null && !update.getProductName().isBlank()) {
            product.setProductName(update.getProductName());
        }

        if (update.getSku() != null && !update.getSku().isBlank()) {
            if (!product.getSku().equals(update.getSku())
                    && productRepository.existsBySku(update.getSku())) {
                throw new DuplicateProductException();
            }
            product.setSku(update.getSku());
        }

        if(update.getBarcode() != null && !update.getBarcode().isBlank()) {
            if(!product.getBarcode().equals(update.getBarcode())
                    && productRepository.existsByBarcode(update.getBarcode())) {
                throw new DuplicateProductException();
            }
            product.setBarcode(update.getBarcode());
        }

        if(update.getCategoryId() != null) {
            CategoryEntity category = categoryRepository.findById(update.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category"));
            product.setCategory(category);
        }

        if(update.getCostPrice() != null) {
            product.setCostPrice(update.getCostPrice());
        }

        if(update.getSellingPrice()!= null) {
            product.setSellingPrice(update.getSellingPrice());
        }

        if(update.getReorderLevel()!= null) {
            product.setReorderLevel(update.getReorderLevel());
        }

        String oldImagePublicId = product.getImagePublicId();
        if (update.getImageUrl() != null) {
            product.setImageUrl(update.getImageUrl());
            product.setImagePublicId(update.getImagePublicId());
        }

        ProductEntity savedProduct = productRepository.save(product);

        if (oldImagePublicId != null
                && !oldImagePublicId.equals(savedProduct.getImagePublicId())) {
            deleteImage(oldImagePublicId);
        }

        return productMapper.toDetailedResponse(savedProduct);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "product", allEntries = true),
            @CacheEvict(value = "productAll", allEntries = true),
            @CacheEvict(value = "inventory", allEntries = true),
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "purchase", allEntries = true),
            @CacheEvict(value = "purchaseAll", allEntries = true),
            @CacheEvict(value = "sale", allEntries = true),
            @CacheEvict(value = "saleAll", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public void deleteProductById(Long id) {

        ProductEntity product = productRepository.findProductById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product"));

        productRepository.delete(product);
        deleteImage(product.getImagePublicId());

    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "product", allEntries = true),
            @CacheEvict(value = "productAll", allEntries = true),
            @CacheEvict(value = "inventory", allEntries = true),
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "purchase", allEntries = true),
            @CacheEvict(value = "purchaseAll", allEntries = true),
            @CacheEvict(value = "sale", allEntries = true),
            @CacheEvict(value = "saleAll", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public void deleteAllProducts() {

        List<String> imagePublicIds = productRepository.findAll().stream()
                .map(ProductEntity::getImagePublicId)
                .toList();
        productRepository.deleteAll();

        for (String imagePublicId : imagePublicIds) {
            deleteImage(imagePublicId);
        }
    }

    // -> Cloudinary helpder
    private void deleteImage(String imagePublicId) {
        if (imagePublicId == null || imagePublicId.isBlank()) {
            return;
        }

        try {
            cloudinaryImageService.deleteImage(imagePublicId);
        } catch (CloudinaryOperationException exception) {
            log.error("Could not delete Cloudinary image with public ID {}", imagePublicId, exception);
        }
    }
}
