package com.spring.backend.module.product.inventory.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;

import com.spring.backend.module.notification.service.interfaces.NotificationService;
import com.spring.backend.module.product.inventory.dto.request.InventoryUpdateRequest;
import com.spring.backend.module.product.inventory.dto.response.InventoryResponse;
import com.spring.backend.module.product.inventory.entity.InventoryEntity;
import com.spring.backend.module.product.inventory.mapper.InventoryMapper;
import com.spring.backend.module.product.inventory.repository.InventoryRepository;
import com.spring.backend.module.product.inventory.service.interfaces.InventoryService;
import com.spring.backend.module.product.product.entity.ProductEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryMapper inventoryMapper;
    private final NotificationService notificationService;

    @Override
    @Transactional(readOnly = true)
    public Long getInventoryProductQuantity() {
        return inventoryRepository.sumProductQuantity().orElse(0L);
    }

    @Override
    @Transactional(readOnly = true)
    public Long getAllOutOfStockProductCount() {
        return inventoryRepository.countByProductQuantity(0);
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getInventoryValue() {
        return inventoryRepository.sumInventoryValue().orElse(BigDecimal.ZERO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryResponse> getAllInventoriesBelowReorderLevel() {
        return inventoryRepository.findAllBelowReorderLevel().stream()
                .map(inventoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Long getAllBelowReorderLevelProductCount() {
        return inventoryRepository.countAllBelowReorderLevel();
    }


    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "inventoryAll")
    public List<InventoryResponse> getAllInventories(){

        return inventoryRepository.findAll().stream()
                .map(InventoryEntity -> inventoryMapper.toResponse(InventoryEntity))
                .toList();

    }


    @Override
    @Transactional(readOnly = true)
    public Page<InventoryResponse> getAllInventoriesByProductName(
            String productName,
            int page,
            int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<InventoryEntity> inventories;

        if (productName == null || productName.isBlank()) {
            inventories = inventoryRepository.findAll(pageable);
        } else {
            inventories = inventoryRepository
                    .findByProductProductNameContainingIgnoreCase(
                            productName.trim(),
                            pageable);
        }

        return inventories.map(InventoryEntity -> inventoryMapper.toResponse(InventoryEntity));
    }

    @Override
    @Transactional(readOnly = true)
    public InventoryResponse getInventoryById(Long id) {

        InventoryEntity inventory = inventoryRepository.findInventoryById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory"));

        return inventoryMapper.toResponse(inventory);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public InventoryResponse updateInventoryById(Long id, InventoryUpdateRequest request) {
        InventoryEntity inventory = inventoryRepository.findInventoryById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory"));

        int previousQuantity = inventory.getProductQuantity();
        Integer updatedQuantity = request.getQuantity();
        inventory.setProductQuantity(updatedQuantity);

        InventoryEntity updatedInventory = inventoryRepository.save(inventory);
        if (updatedQuantity != null) {
            notifyIfStockDroppedBelowReorderLevel(inventory, previousQuantity, updatedQuantity);
        }

        return inventoryMapper.toResponse(updatedInventory);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public void createInventory(ProductEntity product) {

        InventoryEntity inventory = InventoryEntity.builder()
                .product(product)
                .productQuantity(0)
                .build();

        inventoryRepository.save(inventory);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public void receiveStock(Long productId, int purchaseQuantity, BigDecimal unitCost) {

        if (purchaseQuantity <= 0) {
            throw new IllegalArgumentException("Stock quantity must be greater than zero.");
        }
        if (unitCost == null || unitCost.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Unit cost must be greater than zero.");
        }

        InventoryEntity inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory"));

        int currentQuantity = inventory.getProductQuantity();
        long updatedQuantity = (long) currentQuantity + purchaseQuantity;
        BigDecimal currentStockValue = inventory.getProduct().getCostPrice()
                .multiply(BigDecimal.valueOf(currentQuantity));
        BigDecimal receivedStockValue = unitCost.multiply(BigDecimal.valueOf(purchaseQuantity));
        BigDecimal weightedAverageCost = currentStockValue.add(receivedStockValue)
                .divide(BigDecimal.valueOf(updatedQuantity), 2, RoundingMode.HALF_UP);

        inventory.getProduct().setCostPrice(weightedAverageCost);
        inventory.setProductQuantity(Math.toIntExact(updatedQuantity));
        inventoryRepository.save(inventory);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "inventoryAll", allEntries = true),
            @CacheEvict(value = "outOfStockProducts", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public void decreaseStock(Long productId, int productQuantity) {

        if (productQuantity <= 0) {
            throw new IllegalArgumentException("Stock quantity must be greater than zero.");
        }

        InventoryEntity inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory"));

        if(inventory.getProductQuantity() < productQuantity) {
            throw new IllegalArgumentException("Insufficient stock for product: " + inventory.getProduct().getProductName());
        }

        int previousQuantity = inventory.getProductQuantity();
        int updatedQuantity = previousQuantity - productQuantity;

        inventory.setProductQuantity(updatedQuantity);
        inventoryRepository.save(inventory);

        notifyIfStockDroppedBelowReorderLevel(inventory, previousQuantity, updatedQuantity);

    }

    private void notifyIfStockDroppedBelowReorderLevel(
            InventoryEntity inventory,
            int previousQuantity,
            int updatedQuantity) {

        int reorderLevel = inventory.getProduct().getReorderLevel();
        if (previousQuantity >= reorderLevel && updatedQuantity < reorderLevel) {
            String productName = inventory.getProduct().getProductName();
            String message = productName + " is below its reorder level. Current stock: "
                    + updatedQuantity + ", reorder level: " + reorderLevel + ".";

            notificationService.sendToUsersWithPermission(
                    "INVENTORY_READ",
                    "LOW_STOCK",
                    "Low stock alert",
                    message
            );
        }
    }
}
