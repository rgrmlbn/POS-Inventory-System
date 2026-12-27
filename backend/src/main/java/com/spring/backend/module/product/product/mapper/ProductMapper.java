package com.spring.backend.module.product.product.mapper;

import com.spring.backend.module.product.category.entity.CategoryEntity;
import com.spring.backend.module.product.product.dto.request.ProductCreateRequest;
import com.spring.backend.module.product.product.dto.response.ProductCreateResponse;
import com.spring.backend.module.product.product.dto.response.ProductDetailedResponse;
import com.spring.backend.module.product.product.dto.response.ProductResponse;
import com.spring.backend.module.product.product.entity.ProductEntity;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public ProductEntity toEntity(ProductCreateRequest request, CategoryEntity category) {

        return ProductEntity.builder()
                .productName(request.getProductName())
                .sku(request.getSku())
                .barcode(request.getBarcode())
                .category(category)
                .costPrice(request.getCostPrice())
                .sellingPrice(request.getSellingPrice())
                .reorderLevel(request.getReorderLevel())
                .imageUrl(request.getImageUrl())
                .imagePublicId(request.getImagePublicId())
                .build();
    }

    public ProductResponse toResponse(ProductEntity entity) {
        return ProductResponse.builder()
                .id(entity.getId())
                .productName(entity.getProductName())
                .barcode(entity.getBarcode())
                .categoryId(entity.getCategory().getId())
                .categoryName(entity.getCategory().getCategoryName())
                .sellingPrice(entity.getSellingPrice())
                .costPrice(entity.getCostPrice())
                .imageUrl(entity.getImageUrl())
                .availableQuantity(entity.getInventory().getProductQuantity())
                .build();
    }

    public ProductCreateResponse toCreateResponse(ProductEntity entity) {
        return ProductCreateResponse.builder()
                .id(entity.getId())
                .productName(entity.getProductName())
                .categoryId(entity.getCategory().getId())
                .categoryName(entity.getCategory().getCategoryName())
                .sellingPrice(entity.getSellingPrice())
                .costPrice(entity.getCostPrice())
                .imageUrl(entity.getImageUrl())
                .build();
    }

    public ProductDetailedResponse toDetailedResponse(ProductEntity entity) {
        return ProductDetailedResponse.builder()
                .id(entity.getId())
                .productName(entity.getProductName())
                .sku(entity.getSku())
                .barcode(entity.getBarcode())
                .categoryId(entity.getCategory().getId())
                .categoryName(entity.getCategory().getCategoryName())
                .costPrice(entity.getCostPrice())
                .sellingPrice(entity.getSellingPrice())
                .reorderLevel(entity.getReorderLevel())
                .imageUrl(entity.getImageUrl())
                .availableQuantity(entity.getInventory().getProductQuantity())
                .build();
    }

}
