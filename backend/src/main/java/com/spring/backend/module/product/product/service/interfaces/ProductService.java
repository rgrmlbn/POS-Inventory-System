package com.spring.backend.module.product.product.service.interfaces;

import com.spring.backend.module.product.category.entity.CategoryEntity;
import com.spring.backend.module.product.product.dto.request.ProductCreateRequest;
import com.spring.backend.module.product.product.dto.request.ProductUpdateRequest;
import com.spring.backend.module.product.product.dto.response.ProductCreateResponse;
import com.spring.backend.module.product.product.dto.response.ProductDetailedResponse;
import com.spring.backend.module.product.product.dto.response.ProductResponse;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Map;

public interface ProductService {

    Long getProductCount();

    Map<String, Long> getProductCountsByCategory();

    List<ProductResponse> getAllOutOfStockProducts();

    List<ProductResponse> getAllProducts();

    Page<ProductResponse> getAllProductsByProductName(String productName, int page, int size);

    ProductDetailedResponse getProductById(Long id);

    Page<ProductResponse> getProductBySku(String sku, int page, int size);

    Page<ProductResponse> getAllProductsByCategoryId(Long categoryId, int page, int size);

    ProductCreateResponse createProduct(ProductCreateRequest request);

    ProductDetailedResponse updateProductById(Long id, ProductUpdateRequest update);

    void deleteProductById(Long id);

    void deleteAllProducts();

    void cleanupUnattachedProductImage(String imagePublicId, long timestamp, String signature);


}
