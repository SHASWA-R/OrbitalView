package com.example.demo.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
public class ResourceAssignmentDto {

    @NotNull(message = "Project id is required")
    private Long projectId;

    @NotNull(message = "User id is required")
    private Long userId;

    @DecimalMin(
        value = "0.01",
        message = "Allocation percentage must be greater than 0"
    )
    @DecimalMax(
        value = "100.00",
        message = "Allocation percentage cannot exceed 100"
    )
    private BigDecimal allocationPercentage;

    @Size(
        max = 100,
        message = "Resource role must not exceed 100 characters"
    )
    private String role;
}