package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.inventory.service.interfaces.InventoryService;
import com.spring.backend.module.product.product.repository.ProductRepository;
import com.spring.backend.module.product.sale.enums.SaleStatus;
import com.spring.backend.module.product.sale.mapper.SaleMapper;
import com.spring.backend.module.product.sale.repository.SaleRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SaleServiceImplTest {

    @Test
    void calculatesGrossProfitFromCompletedSalesRevenueAndRecordedCost() {
        SaleRepository saleRepository = mock(SaleRepository.class);
        SaleServiceImpl saleService = new SaleServiceImpl(
                saleRepository,
                mock(SaleMapper.class),
                mock(InventoryService.class),
                mock(ProductRepository.class)
        );
        when(saleRepository.sumSaleTotalAmountBySaleStatus(SaleStatus.COMPLETED))
                .thenReturn(Optional.of(new BigDecimal("46.00")));
        when(saleRepository.sumSaleItemCostBySaleStatus(SaleStatus.COMPLETED))
                .thenReturn(Optional.of(new BigDecimal("27.00")));

        assertEquals(new BigDecimal("19.00"), saleService.getGrossProfit());
        verify(saleRepository).sumSaleTotalAmountBySaleStatus(SaleStatus.COMPLETED);
        verify(saleRepository).sumSaleItemCostBySaleStatus(SaleStatus.COMPLETED);
    }
}
