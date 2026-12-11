package com.example.demo.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;

// import java.math.BigDecimal;
// import java.util.List;
// import java.util.stream.Collectors;

// import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.DashboardStatsDto;
import com.example.demo.dto.DepartmentSummaryDto;
import com.example.demo.entity.Department;
import com.example.demo.entity.ProjectStatus;
import com.example.demo.repository.DepartmentRepository;
import com.example.demo.repository.ProjectRepository;

// import com.example.demo.dto.DashboardStatsDto;
// import com.example.demo.dto.DepartmentSummaryDto;
// import com.example.demo.entity.Department;
// import com.example.demo.entity.ProjectStatus;
// import com.example.demo.repository.DepartmentRepository;
// import com.example.demo.repository.ProjectRepository;

@Service
public class ReportingService {

    // @Autowired
    // ProjectRepository projectRepository;

    // @Autowired
    // DepartmentRepository departmentRepository;

    // @Transactional(readOnly = true)
    // public DashboardStatsDto getDashboardStats() {
    //     // 1. Total projects
    //     long totalProjects = projectRepository.count();

    //     // 2. Active projects
    //     long activeProjects = projectRepository.countByStatus(ProjectStatus.ACTIVE);

    //     // 3. Total departments
    //     long totalDepartments = departmentRepository.count();

    //     // 4. Aggregate total budget across all departments
    //     BigDecimal totalBudget = departmentRepository.findAll()
    //         .stream()
    //         .map(Department::getTotalAnnualBudget)
    //         .reduce(BigDecimal.ZERO, BigDecimal::add);

    //     // 5. Return completed DTO
    //     return DashboardStatsDto.builder()
    //         .totalProjects(totalProjects)
    //         .activeProjects(activeProjects)
    //         .totalDepartments(totalDepartments)
    //         .totalBudget(totalBudget)
    //         .build();
    // }
    // @Transactional(readOnly = true)
    // public List<DepartmentSummaryDto> getGlobalSummary() {
    //     return departmentRepository.findAll()
    //         .stream()
    //         .map(dept -> {
    //             // 2. Calculate total allocated funds for this department
    //             BigDecimal totalAllocated = dept.getProjects() == null ? BigDecimal.ZERO :
    //                 dept.getProjects()
    //                     .stream()
    //                     .map(p -> p.getAllocatedBudget())
    //                     .reduce(BigDecimal.ZERO, BigDecimal::add);

    //             // 3. Map to DepartmentSummaryDto
    //             return DepartmentSummaryDto.builder()
    //                 .departmentName(dept.getName())
    //                 .projectCount(dept.getProjects() == null ? 0 : dept.getProjects().size())
    //                 .totalAllocatedBudget(totalAllocated)
    //                 .remainingBudget(dept.getRemainingBudget())
    //                 .build();
    //         })
    //         .collect(Collectors.toList());
    // }
    
    @Autowired
    ProjectRepository projectRepository;
    
    @Autowired
    DepartmentRepository departmentRepository;
    
    @Transactional(readOnly = true)
    public DashboardStatsDto geDashboardStatsDto(){
        
        long totalProjects = projectRepository.count();
        
        long activeProjects = projectRepository.countByStatus(ProjectStatus.ACTIVE);
        
        long totalDepartments = departmentRepository.count();
        
        BigDecimal totalBudget = departmentRepository.findAll()
        .stream()
        .map(Department::getTotalAnnualBudget)
        .reduce(BigDecimal.ZERO,BigDecimal::add);
        
        return DashboardStatsDto.builder()
        .totalProjects(totalProjects)
        .activeProjects(activeProjects)
        .totalDepartments(totalDepartments)
        .totalBudget(totalBudget)
        .build();
        
    }
    @Transactional(readOnly = true)
    public List<DepartmentSummaryDto> getGlobalSummary(){
        return departmentRepository.findAll()
            .stream()
            .map(dept -> {
                BigDecimal totalAllocated = dept.getProjects() == null?  BigDecimal.ZERO :
                    dept.getProjects()
                        .stream()
                        .map(p-> p.getAllocatedBudget())
                        .reduce(BigDecimal.ZERO,BigDecimal::add);

                return DepartmentSummaryDto.builder()
                    .departmentName(dept.getName())
                    .projectCount(dept.getProjects() == null ? 0 : dept.getProjects().size())
                    .totalAllocatedBudget(totalAllocated)
                    .remainingBudget(dept.getRemainingBudget())
                    .build();
            })
            .collect(Collectors.toList());
    }

}