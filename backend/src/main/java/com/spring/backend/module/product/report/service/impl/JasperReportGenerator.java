package com.spring.backend.module.product.report.service.impl;

import net.sf.jasperreports.engine.JRException;
import net.sf.jasperreports.engine.JasperCompileManager;
import net.sf.jasperreports.engine.JasperExportManager;
import net.sf.jasperreports.engine.JasperFillManager;
import net.sf.jasperreports.engine.JasperPrint;
import net.sf.jasperreports.engine.JasperReport;
import net.sf.jasperreports.engine.data.JRBeanCollectionDataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class JasperReportGenerator {

    private static final Logger LOGGER = LoggerFactory.getLogger(JasperReportGenerator.class);

    private final Map<String, JasperReport> compiledReports = new ConcurrentHashMap<>();

    public byte[] generatePdf(
            String templateName,
            Map<String, Object> parameters,
            Collection<?> rows) {
        try {
            JasperPrint report = JasperFillManager.fillReport(
                    getCompiledReport(templateName),
                    parameters,
                    new JRBeanCollectionDataSource(rows)
            );
            return JasperExportManager.exportReportToPdf(report);
        } catch (JRException exception) {
            throw new IllegalStateException("Could not generate report " + templateName + ".", exception);
        }
    }

    private JasperReport getCompiledReport(String templateName) {
        JasperReport report = compiledReports.get(templateName);

        if (report == null) {
            report = compileReport(templateName);
            compiledReports.put(templateName, report);
        }

        return report;
    }

    private JasperReport compileReport(String templateName) {
        ClassPathResource reportResource = new ClassPathResource("reports/" + templateName);
        try (InputStream reportTemplate = reportResource.getInputStream()) {
            return JasperCompileManager.compileReport(reportTemplate);
        } catch (IOException | JRException exception) {
            LOGGER.error("Could not load or compile report template {}.", templateName, exception);
            throw new IllegalStateException("Could not load report template " + templateName + ".", exception);
        }
    }
}
