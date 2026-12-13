package com.spring.backend.module.product.dashboard.mapper;

import com.spring.backend.module.product.dashboard.dto.response.DashboardResponse;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class DashboardMapperTest {

    @Test
    void includesBelowReorderCountAndGrossProfitInDashboardResponse() {
        DashboardMapper dashboardMapper = new DashboardMapper();

        DashboardResponse response = dashboardMapper.toDashboardResponse(
                8L,
                41L,
                4L,
                new BigDecimal("2161.25"),
                new BigDecimal("2622.50"),
                new BigDecimal("857.25"),
                3L,
                new BigDecimal("125.75"),
                Map.of("Beverages", 4L, "Snacks", 4L)
        );

        assertEquals(3L, response.getBelowReorderLevelProductCount());
        assertEquals(new BigDecimal("125.75"), response.getGrossProfit());
    }
}
