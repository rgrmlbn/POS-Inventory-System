package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.product.inventory.entity.InventoryEntity;
import com.spring.backend.module.product.inventory.repository.InventoryRepository;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.report.dto.response.InventoryReportRow;
import com.spring.backend.module.product.report.service.interfaces.InventoryReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InventoryReportServiceImpl implements InventoryReportService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final String TEMPLATE_NAME = "inventory.jrxml";

    private final InventoryRepository inventoryRepository;
    private final JasperReportGenerator jasperReportGenerator;

    @Override
    @Transactional(readOnly = true)
    public byte[] generateInventoryReport() {
        List<InventoryEntity> inventories = inventoryRepository.findAllByOrderByProductProductNameAsc();
        List<InventoryReportRow> rows = new ArrayList<>();
        BigDecimal inventoryCostValue = ZERO;
        BigDecimal inventoryRetailValue = ZERO;
        long belowReorderLevelCount = 0;
        long outOfStockCount = 0;

        for (InventoryEntity inventory : inventories) {
            ProductEntity product = inventory.getProduct();
            int quantityOnHand = inventory.getProductQuantity();
            BigDecimal costValue = product.getCostPrice().multiply(BigDecimal.valueOf(quantityOnHand));
            BigDecimal retailValue = product.getSellingPrice().multiply(BigDecimal.valueOf(quantityOnHand));

            if (quantityOnHand < product.getReorderLevel()) {
                belowReorderLevelCount++;
            }
            if (quantityOnHand == 0) {
                outOfStockCount++;
            }

            inventoryCostValue = inventoryCostValue.add(costValue);
            inventoryRetailValue = inventoryRetailValue.add(retailValue);
            rows.add(InventoryReportRow.builder()
                    .productName(product.getProductName())
                    .sku(product.getSku())
                    .categoryName(product.getCategory().getCategoryName())
                    .quantityOnHand(quantityOnHand)
                    .reorderLevel(product.getReorderLevel())
                    .stockStatus(getStockStatus(quantityOnHand, product.getReorderLevel()))
                    .unitCost(product.getCostPrice())
                    .sellingPrice(product.getSellingPrice())
                    .inventoryCostValue(costValue)
                    .inventoryRetailValue(retailValue)
                    .build());
        }

        Map<String, Object> parameters = new HashMap<>();
        parameters.put("productCount", (long) rows.size());
        parameters.put("belowReorderLevelCount", belowReorderLevelCount);
        parameters.put("outOfStockCount", outOfStockCount);
        parameters.put("inventoryCostValue", inventoryCostValue);
        parameters.put("inventoryRetailValue", inventoryRetailValue);

        return jasperReportGenerator.generatePdf(TEMPLATE_NAME, parameters, rows);
    }

    private String getStockStatus(int quantityOnHand, int reorderLevel) {
        if (quantityOnHand == 0) {
            return "OUT OF STOCK";
        }
        if (quantityOnHand < reorderLevel) {
            return "LOW STOCK";
        }
        return "IN STOCK";
    }
}
