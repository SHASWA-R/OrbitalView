package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.example.demo.entity.ProjectStatus;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
public class ProjectCreationDto {

    @NotBlank(message = "Project title is required")
    @Size(max = 150, message = "Project title cannot exceed 150 characters")
    private String title;

    @Size(max = 2000, message = "Project description cannot exceed 2000 characters")
    private String description;

    @NotNull(message = "Allocated budget is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Allocated budget cannot be negative")
    private BigDecimal allocatedBudget;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @NotEmpty(message = "Department is required")
    @Size(min = 1, max = 1, message = "Exactly one department must be selected")
    private List<Long> departmentIds;

    /**
     * Optional status. CREATE defaults to PROPOSED when omitted.
     * UPDATE preserves the current status when omitted.
     */
    private ProjectStatus status;
}
