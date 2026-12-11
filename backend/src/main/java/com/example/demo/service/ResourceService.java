package com.example.demo.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.ResourceAssignmentDto;
import com.example.demo.entity.Project;
import com.example.demo.entity.ResourceAssignment;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.ResourceConflictException;
import com.example.demo.repository.ProjectRepository;
import com.example.demo.repository.ResourceAssignmentRepository;
import com.example.demo.repository.SystemUserRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class ResourceService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final BigDecimal DEFAULT_ALLOCATION =
            new BigDecimal("100.00");
    private static final BigDecimal MAX_ALLOCATION =
            new BigDecimal("100.00");

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private SystemUserRepository userRepository;

    @Autowired
    private ResourceAssignmentRepository assignmentRepository;

    @Transactional
    public ResourceAssignment assignResource(
            ResourceAssignmentDto dto) {

        if (dto == null) {
            throw new IllegalArgumentException(
                    "Resource assignment data is required"
            );
        }

        if (dto.getProjectId() == null) {
            throw new IllegalArgumentException(
                    "Project id is required"
            );
        }

        if (dto.getUserId() == null) {
            throw new IllegalArgumentException(
                    "User id is required"
            );
        }

        Project project = projectRepository
                .findById(dto.getProjectId())
                .orElseThrow(
                    () -> new EntityNotFoundException(
                        "Project not found with id: "
                        + dto.getProjectId()
                    )
                );

        SystemUser user = userRepository
                .findById(dto.getUserId())
                .orElseThrow(
                    () -> new EntityNotFoundException(
                        "User not found with id: "
                        + dto.getUserId()
                    )
                );

        BigDecimal requestedAllocation =
                normalizeAllocation(
                    dto.getAllocationPercentage()
                );

        List<ResourceAssignment> existingAssignments =
                assignmentRepository.findByUserId(user.getId());

        BigDecimal currentTotal =
                existingAssignments.stream()
                    .map(ResourceAssignment::getAllocationPercentage)
                    .map(this::safeAmount)
                    .reduce(ZERO, BigDecimal::add);

        BigDecimal newTotal =
                currentTotal.add(requestedAllocation);

        if (newTotal.compareTo(MAX_ALLOCATION) > 0) {
            throw new ResourceConflictException(
                "User capacity exceeded. Current: "
                + currentTotal
                + "%, Requested: "
                + requestedAllocation
                + "%, Available: "
                + MAX_ALLOCATION.subtract(currentTotal)
                + "%"
            );
        }

        boolean alreadyAssigned =
                existingAssignments.stream()
                    .anyMatch(
                        assignment ->
                            assignment.getProject() != null
                            && assignment.getProject().getId() != null
                            && assignment.getProject()
                                .getId()
                                .equals(project.getId())
                    );

        if (alreadyAssigned) {
            throw new ResourceConflictException(
                "This resource is already assigned to the selected project."
            );
        }

        ResourceAssignment assignment =
                new ResourceAssignment();

        assignment.setProject(project);
        assignment.setUser(user);
        assignment.setAllocationPercentage(
                requestedAllocation
        );

        String resourceRole = dto.getRole();

        if (resourceRole != null
                && !resourceRole.trim().isEmpty()) {
            assignment.setRole(
                resourceRole.trim()
            );
        } else {
            assignment.setRole(
                user.getRole() != null
                    ? user.getRole().name()
                    : "RESOURCE"
            );
        }

        return assignmentRepository.save(assignment);
    }

    private BigDecimal normalizeAllocation(
            BigDecimal allocationPercentage) {

        if (allocationPercentage == null) {
            return DEFAULT_ALLOCATION;
        }

        BigDecimal normalized =
                allocationPercentage.stripTrailingZeros();

        if (normalized.compareTo(ZERO) <= 0) {
            throw new ResourceConflictException(
                "Allocation percentage must be greater than 0."
            );
        }

        if (normalized.compareTo(MAX_ALLOCATION) > 0) {
            throw new ResourceConflictException(
                "Allocation percentage cannot exceed 100%."
            );
        }

        return allocationPercentage;
    }

    private BigDecimal safeAmount(BigDecimal value) {
        return value == null
                ? ZERO
                : value;
    }
}