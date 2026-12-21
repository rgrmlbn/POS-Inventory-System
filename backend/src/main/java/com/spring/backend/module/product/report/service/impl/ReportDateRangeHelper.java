package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.exception.reports.InvalidReportDateRangeException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

@Component
public class ReportDateRangeHelper {

    private final ZoneId reportingZone;

    public ReportDateRangeHelper(@Value("${app.reporting.time-zone:UTC}") String reportingTimeZone) {
        this.reportingZone = ZoneId.of(reportingTimeZone);
    }

    public DateRange resolve(LocalDate startDate, LocalDate endDate) {
        if (endDate.isBefore(startDate)) {
            throw new InvalidReportDateRangeException();
        }

        return new DateRange(
                startDate,
                endDate,
                startDate.atStartOfDay(reportingZone).toInstant(),
                endDate.plusDays(1).atStartOfDay(reportingZone).toInstant()
        );
    }

    public LocalDate toLocalDate(Instant instant) {
        return instant.atZone(reportingZone).toLocalDate();
    }

    public void addDateRangeParameters(Map<String, Object> parameters, DateRange dateRange) {
        parameters.put("startDate", dateRange.startDate().toString());
        parameters.put("endDate", dateRange.endDate().toString());
    }

    public record DateRange(
            LocalDate startDate,
            LocalDate endDate,
            Instant startInclusive,
            Instant endExclusive) {
    }
}
