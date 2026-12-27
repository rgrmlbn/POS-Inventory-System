package com.spring.backend.module.product.sale.service.interfaces;

public interface SaleScannerService {

    void scanBarcode(Long recipientUserId, String barcode);
}
