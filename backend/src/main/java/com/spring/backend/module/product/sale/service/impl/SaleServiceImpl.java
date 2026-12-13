package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;
import com.spring.backend.module.product.inventory.service.interfaces.InventoryService;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.product.repository.ProductRepository;
import com.spring.backend.module.product.sale.dto.request.SaleCreateRequest;
import com.spring.backend.module.product.sale.dto.request.SaleItemCreateRequest;
import com.spring.backend.module.product.sale.dto.response.SaleResponse;
import com.spring.backend.module.product.sale.entity.SaleEntity;
import com.spring.backend.module.product.sale.entity.SaleItemEntity;
import com.spring.backend.module.product.sale.enums.SaleStatus;
import com.spring.backend.module.product.sale.mapper.SaleMapper;
import com.spring.backend.module.product.sale.repository.SaleRepository;
import com.spring.backend.module.product.sale.service.interfaces.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SaleServiceImpl implements SaleService {

    private final SaleRepository saleRepository;
    private final SaleMapper saleMapper;
    private final InventoryService inventoryService;
    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getSaleTotalAmount() {
        return saleRepository.sumSaleTotalAmount().orElse(BigDecimal.ZERO);
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getGrossProfit() {
        BigDecimal completedSalesRevenue = saleRepository
                .sumSaleTotalAmountBySaleStatus(SaleStatus.COMPLETED)
                .orElse(BigDecimal.ZERO);
        BigDecimal completedSalesCost = saleRepository
                .sumSaleItemCostBySaleStatus(SaleStatus.COMPLETED)
                .orElse(BigDecimal.ZERO);

        return completedSalesRevenue.subtract(completedSalesCost);
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "saleAll")
    public List<SaleResponse> getAllSales(){

        return saleRepository.findAll().stream()
                .map(SaleEntity -> saleMapper.toResponse(SaleEntity))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SaleResponse> getAllSalesByProductName(String productName, int page, int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<SaleEntity> sales;

        if(productName == null || productName.isBlank()) {
            sales = saleRepository.findAll(pageable);
        } else {
            sales = saleRepository
                    .findDistinctBySaleItemsProductProductNameContainingIgnoreCase(
                        productName.trim(),
                        pageable
                    );
        }

        return sales.map(SaleEntity -> saleMapper.toResponse(SaleEntity));
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "sale", key = "#id")
    public SaleResponse getSaleById(Long id) {

        SaleEntity sale = saleRepository.findSaleById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale"));

        return saleMapper.toResponse(sale);
    }

    @Override
    @Transactional
    @Caching(evict = {
            @CacheEvict(value = "sale", allEntries = true),
            @CacheEvict(value = "saleAll", allEntries = true),
            @CacheEvict(value = "dataDashboard", allEntries = true)
    })
    public SaleResponse createSale(SaleCreateRequest request) {

        SaleEntity sale = saleMapper.toEntity(request);
        sale.setReceiptNumber(generateReceiptNumber());
        sale.setSaleStatus(SaleStatus.COMPLETED);

        BigDecimal subTotal = BigDecimal.ZERO;
        List<SaleItemEntity> saleItems = new ArrayList<>();

        for (SaleItemCreateRequest itemRequest : request.getItems()) {

            ProductEntity product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product"));

            // Checks stock and decrements; throws if insufficient
            inventoryService.decreaseStock(product.getId(), itemRequest.getQuantity());

            SaleItemEntity item = saleMapper.toItemEntity(itemRequest, product, sale);

            BigDecimal lineTotal = product.getSellingPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.getQuantity()));

            item.setLineTotal(lineTotal);

            saleItems.add(item);

            subTotal = subTotal.add(item.getLineTotal());

        }
        sale.setSaleItems(saleItems);

        BigDecimal discount = request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO;

        if (discount.compareTo(subTotal) > 0) {
            throw new IllegalArgumentException("Discount cannot exceed the subtotal.");
        }

        BigDecimal totalAmount = subTotal.subtract(discount);

        if (request.getAmountPaid().compareTo(totalAmount) < 0) {
            throw new IllegalArgumentException("Amount paid is less than the total amount.");
        }

        sale.setSubTotal(subTotal);
        sale.setDiscount(discount);
        sale.setTotalAmount(totalAmount);
        sale.setChangeAmount(request.getAmountPaid().subtract(totalAmount));

        return saleMapper.toResponse(saleRepository.save(sale));
    }

    private String generateReceiptNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String random = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "RCP-" + date + "-" + random;
    }
}
