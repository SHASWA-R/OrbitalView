package com.example.demo.dto;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardStatsDto {
    private long totalProjects;
    private long activeProjects;
    private long totalDepartments;
    private BigDecimal totalBudget;
    
    
}
