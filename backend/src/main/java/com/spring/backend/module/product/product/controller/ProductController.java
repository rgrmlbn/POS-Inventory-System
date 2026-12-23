package com.spring.backend.module.product.product.controller;

import com.spring.backend.module.product.product.dto.request.ProductCreateRequest;
import com.spring.backend.module.product.product.dto.request.ProductImageCleanupRequest;
import com.spring.backend.module.product.product.dto.request.ProductUpdateRequest;
import com.spring.backend.module.product.product.dto.response.CloudinaryUploadSignatureResponse;
import com.spring.backend.module.product.product.dto.response.ProductCreateResponse;
import com.spring.backend.module.product.product.dto.response.ProductDetailedResponse;
import com.spring.backend.module.product.product.dto.response.ProductResponse;
import com.spring.backend.module.product.product.service.impl.CloudinaryImageService;
import com.spring.backend.module.product.product.service.interfaces.ProductService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Validated
public class ProductController {

    private final ProductService productService;
    private final CloudinaryImageService cloudinaryImageService;

    @PostMapping("/image-upload-signature")
    @PreAuthorize("hasAnyAuthority('PRODUCT_CREATE', 'PRODUCT_UPDATE')")
    public ResponseEntity<CloudinaryUploadSignatureResponse> createImageUploadSignature() {
        return ResponseEntity.ok(cloudinaryImageService.createUploadSignature());
    }

    @PostMapping("/image-upload-cleanup")
    @PreAuthorize("hasAnyAuthority('PRODUCT_CREATE', 'PRODUCT_UPDATE')")
    public ResponseEntity<Void> cleanupUnattachedProductImage(
            @RequestBody @Valid ProductImageCleanupRequest request) {
        productService.cleanupUnattachedProductImage(
                request.getImagePublicId(),
                request.getTimestamp(),
                request.getSignature()
        );
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<List<ProductResponse>> getAllProducts() {

        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/category-counts")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<Map<String, Long>> getProductCountsByCategory() {
        return ResponseEntity.ok(productService.getProductCountsByCategory());
    }

    @GetMapping("/outOfStockProducts")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<List<ProductResponse>> getAllOutOfStockProducts() {

        return ResponseEntity.ok(productService.getAllOutOfStockProducts());
    }


    @GetMapping("/productName")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<Page<ProductResponse>> getAllProductsByName(
            @RequestParam(required = false) String productName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(productService.getAllProductsByProductName(productName, page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ProductDetailedResponse> getProductById(
            @PathVariable @Positive Long id) {

        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/sku")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<Page<ProductResponse>> getProductBySku(
            @RequestParam(required = false) String sku,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(productService.getProductBySku(sku, page, size));
    }

    @GetMapping("/category/{categoryId}")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<Page<ProductResponse>> getAllProductsByCategoryId(
            @PathVariable @Positive Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(productService.getAllProductsByCategoryId(categoryId, page, size));
    }

    @PostMapping("/create")
    @PreAuthorize("hasAuthority('PRODUCT_CREATE')")
    public ResponseEntity<ProductCreateResponse> createProduct(
            @RequestBody @Valid ProductCreateRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.createProduct(request));
    }

    @PatchMapping("/{id}/update")
    @PreAuthorize("hasAuthority('PRODUCT_UPDATE')")
    public ResponseEntity<ProductDetailedResponse> updateProductById(
            @PathVariable @Positive Long id,
            @RequestBody @Valid ProductUpdateRequest update) {

        return ResponseEntity.ok(productService.updateProductById(id, update));
    }

    @DeleteMapping("/{id}/delete")
    @PreAuthorize("hasAuthority('PRODUCT_DELETE')")
    public ResponseEntity<Void> deleteProductById(
            @PathVariable @Positive Long id) {

        productService.deleteProductById(id);

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/delete-all")
    @PreAuthorize("hasAuthority('PRODUCT_DELETE')")
    public ResponseEntity<Void> deleteAllProducts() {

        productService.deleteAllProducts();

        return ResponseEntity.noContent().build();
    }
}
