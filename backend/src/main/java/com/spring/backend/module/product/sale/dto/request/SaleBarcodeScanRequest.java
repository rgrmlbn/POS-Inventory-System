package com.spring.backend.module.product.sale.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SaleBarcodeScanRequest {

    @NotBlank(message = "Barcode is required")
    @Size(max = 100, message = "Barcode must not exceed 100 characters")
    private String barcode;
}
