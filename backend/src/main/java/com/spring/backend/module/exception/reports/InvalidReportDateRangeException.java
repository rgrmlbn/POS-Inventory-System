package com.spring.backend.module.exception.reports;

public class InvalidReportDateRangeException extends RuntimeException {

    public InvalidReportDateRangeException() {
        super("The report end date must be on or after the start date.");
    }
}
