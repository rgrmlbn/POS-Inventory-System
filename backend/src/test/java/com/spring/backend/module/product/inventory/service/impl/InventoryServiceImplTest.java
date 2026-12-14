package com.spring.backend.module.product.inventory.service.impl;

import com.spring.backend.module.notification.service.interfaces.NotificationService;
import com.spring.backend.module.product.inventory.dto.response.InventoryResponse;
import com.spring.backend.module.product.inventory.entity.InventoryEntity;
import com.spring.backend.module.product.inventory.mapper.InventoryMapper;
import com.spring.backend.module.product.inventory.repository.InventoryRepository;
import com.spring.backend.module.product.product.entity.ProductEntity;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class InventoryServiceImplTest {

    @Test
    void countsInventoriesWithZeroProductQuantity() {
        InventoryRepository inventoryRepository = mock(InventoryRepository.class);
        InventoryServiceImpl inventoryService = new InventoryServiceImpl(
                inventoryRepository,
                mock(InventoryMapper.class),
                mock(NotificationService.class)
        );
        when(inventoryRepository.countByProductQuantity(0)).thenReturn(3L);

        assertEquals(3L, inventoryService.getAllOutOfStockProductCount());
        verify(inventoryRepository).countByProductQuantity(0);
    }

    @Test
    void returnsInventoriesBelowTheirProductReorderLevel() {
        InventoryRepository inventoryRepository = mock(InventoryRepository.class);
        InventoryMapper inventoryMapper = mock(InventoryMapper.class);
        InventoryServiceImpl inventoryService = new InventoryServiceImpl(
                inventoryRepository,
                inventoryMapper,
                mock(NotificationService.class)
        );
        InventoryEntity inventory = new InventoryEntity();
        InventoryResponse response = InventoryResponse.builder().productId(1L).build();
        when(inventoryRepository.findAllBelowReorderLevel()).thenReturn(List.of(inventory));
        when(inventoryMapper.toResponse(inventory)).thenReturn(response);

        assertEquals(List.of(response), inventoryService.getAllInventoriesBelowReorderLevel());
        verify(inventoryRepository).findAllBelowReorderLevel();
        verify(inventoryMapper).toResponse(inventory);
    }

    @Test
    void countsInventoriesBelowTheirProductReorderLevel() {
        InventoryRepository inventoryRepository = mock(InventoryRepository.class);
        InventoryServiceImpl inventoryService = new InventoryServiceImpl(
                inventoryRepository,
                mock(InventoryMapper.class),
                mock(NotificationService.class)
        );
        when(inventoryRepository.countAllBelowReorderLevel()).thenReturn(4L);

        assertEquals(4L, inventoryService.getAllBelowReorderLevelProductCount());
        verify(inventoryRepository).countAllBelowReorderLevel();
    }

    @Test
    void receivesStockAndUpdatesProductCostUsingWeightedAverage() {
        InventoryRepository inventoryRepository = mock(InventoryRepository.class);
        InventoryServiceImpl inventoryService = new InventoryServiceImpl(
                inventoryRepository,
                mock(InventoryMapper.class),
                mock(NotificationService.class)
        );
        ProductEntity product = ProductEntity.builder()
                .costPrice(new BigDecimal("15.00"))
                .build();
        InventoryEntity inventory = InventoryEntity.builder()
                .product(product)
                .productQuantity(10)
                .build();
        when(inventoryRepository.findByProductId(1L)).thenReturn(Optional.of(inventory));

        inventoryService.receiveStock(1L, 10, new BigDecimal("18.00"));

        assertEquals(20, inventory.getProductQuantity());
        assertEquals(new BigDecimal("16.50"), product.getCostPrice());
        verify(inventoryRepository).save(inventory);
    }
}
