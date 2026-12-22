package com.spring.backend.module.product.product.dto.response;

import lombok.*;

import java.math.BigDecimal;



@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateResponse {

    private Long id;
    private String productName;
    private Long categoryId;
    private String categoryName;
    private BigDecimal sellingPrice;
    private BigDecimal costPrice;
    private String imageUrl;
}
