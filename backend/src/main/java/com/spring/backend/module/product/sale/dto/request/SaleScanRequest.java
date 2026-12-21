package com.spring.backend.module.product.sale.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SaleScanRequest {

    @NotBlank(message = "Barcode is required.")
    @Size(max = 100, message = "Barcode cannot exceed 100 characters.")
    private String barcode;
}
