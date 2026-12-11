package com.example.demo.dto;

import java.math.BigDecimal;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DepartmentSummaryDto {
    private String departmentName;
    private int projectCount;
    private BigDecimal totalAllocatedBudget;
    private BigDecimal remainingBudget;
    private double averageProjectCompletion;
    
    
}
