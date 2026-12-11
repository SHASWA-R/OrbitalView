package com.example.demo.service;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Project;
import com.example.demo.entity.ResourceAssignment;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.repository.ProjectRepository;
import com.example.demo.repository.ResourceAssignmentRepository;
import com.example.demo.repository.SystemUserRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class AllocationService {
    @Autowired
    ResourceAssignmentRepository assignmentRepository;

    @Autowired
    SystemUserRepository userRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Transactional
    public ResourceAssignment assignToProject(Long userId, Long projectId, BigDecimal percentage){

        //retrieve
        BigDecimal currentTotal = assignmentRepository.sumAllocationByUserId(userId);

        //if null,default to bigdecimal.zero
        if(currentTotal == null)
            currentTotal = BigDecimal.ZERO;
        if(currentTotal.add(percentage).compareTo(new BigDecimal("100"))> 0)
            throw new BusinessValidationException(
                "User workload capacity exceeded.Current: " + currentTotal + "%, Requested: " + percentage + "%"
            );

        SystemUser user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + userId));

        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new EntityNotFoundException("Project not found with id: " + projectId));

        ResourceAssignment assignment = new ResourceAssignment();
        assignment.setUser(user);
        assignment.setProject(project);
        assignment.setAllocationPercentage(percentage);

        return assignmentRepository.save(assignment);

    }


    
    
}
