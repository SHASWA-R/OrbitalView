package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.DashboardStatsDto;
import com.example.demo.service.ReportingService;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired
    ReportingService reportingService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard() {
        DashboardStatsDto result = reportingService.geDashboardStatsDto();
        return ResponseEntity.ok(result);
    }
}