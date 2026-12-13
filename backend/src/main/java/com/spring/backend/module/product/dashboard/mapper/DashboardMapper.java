package com.spring.backend.module.product.dashboard.mapper;

import com.spring.backend.module.product.dashboard.dto.response.DashboardResponse;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Map;

@Component
public class DashboardMapper {
    public DashboardResponse toDashboardResponse(
            Long productCount,
            Long inventoryProductQuantity,
            Long outOfStockProductCount,
            BigDecimal inventoryValue,
            BigDecimal purchaseTotalCost,
            BigDecimal saleTotalAmount,
            Long belowReorderLevelProductCount,
            BigDecimal grossProfit,
            Map<String, Long> productCountsByCategory
            ) {
        return DashboardResponse.builder()
                .productCount(productCount)
                .inventoryProductQuantity(inventoryProductQuantity)
                .outOfStockProductCount(outOfStockProductCount)
                .inventoryValue(inventoryValue)
                .purchaseTotalCost(purchaseTotalCost)
                .saleTotalAmount(saleTotalAmount)
                .belowReorderLevelProductCount(belowReorderLevelProductCount)
                .grossProfit(grossProfit)
                .productCountsByCategory(productCountsByCategory)
                .build();
    }
}
