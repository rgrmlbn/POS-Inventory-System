package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.report.service.impl.JasperReportGenerator;
import com.spring.backend.module.product.sale.dto.response.SaleDetailedResponse;
import com.spring.backend.module.product.sale.service.interfaces.SaleReceiptService;
import com.spring.backend.module.product.sale.service.interfaces.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SaleReceiptServiceImpl implements SaleReceiptService {

    private static final String TEMPLATE_NAME = "sale-receipt.jrxml";
    private static final DateTimeFormatter RECEIPT_DATE_FORMAT =
            DateTimeFormatter.ofPattern("MMM d, yyyy h:mm a 'UTC'").withZone(ZoneOffset.UTC);

    private final SaleService saleService;
    private final JasperReportGenerator jasperReportGenerator;

    @Override
    @Transactional(readOnly = true)
    public byte[] generateReceipt(Long saleId) {
        SaleDetailedResponse sale = saleService.getSaleById(saleId);

        Map<String, Object> parameters = new HashMap<>();
        parameters.put("receiptNumber", sale.getReceiptNumber());
        parameters.put("createdAt", RECEIPT_DATE_FORMAT.format(sale.getCreatedAt()));
        parameters.put("paymentMethod", sale.getPaymentMethod().name());
        parameters.put("status", sale.getStatus().name());
        parameters.put("subtotal", sale.getSubtotal());
        parameters.put("discount", sale.getDiscount());
        parameters.put("totalAmount", sale.getTotalAmount());
        parameters.put("amountPaid", sale.getAmountPaid());
        parameters.put("changeAmount", sale.getChangeAmount());

        return jasperReportGenerator.generatePdf(TEMPLATE_NAME, parameters, sale.getItems());
    }
}
