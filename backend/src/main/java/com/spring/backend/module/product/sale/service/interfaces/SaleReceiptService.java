package com.spring.backend.module.product.sale.service.interfaces;

public interface SaleReceiptService {

    byte[] generateReceipt(Long saleId);
}
