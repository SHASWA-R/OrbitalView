package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.DepartmentSummaryDto;
import com.example.demo.service.ReportingService;

@RestController
@RequestMapping("/api/reports")
public class ReportingController {

    @Autowired
    ReportingService reportingService;

    @GetMapping("/global-summary")
    @PreAuthorize("hasRole('STRATEGIC_DIRECTOR')")
    public ResponseEntity<List<DepartmentSummaryDto>> getGlobalSummary() {
        List<DepartmentSummaryDto> result = reportingService.getGlobalSummary();
        return ResponseEntity.ok(result);
    }
}