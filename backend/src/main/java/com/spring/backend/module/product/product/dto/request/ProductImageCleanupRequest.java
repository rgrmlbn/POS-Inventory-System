package com.spring.backend.module.product.product.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class ProductImageCleanupRequest {

    @NotBlank(message = "Product image public ID is required")
    @Pattern(
            regexp = "^products/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
            message = "Product image public ID is invalid"
    )
    private String imagePublicId;

    @Positive(message = "Upload timestamp must be positive")
    private long timestamp;

    @NotBlank(message = "Upload signature is required")
    private String signature;
}
