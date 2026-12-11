package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.ResourceAssignmentDto;
import com.example.demo.entity.ResourceAssignment;
import com.example.demo.service.ResourceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    @Autowired
    private ResourceService resourceService;

    @PostMapping("/assign")
    @PreAuthorize(
        "hasAnyRole('STRATEGIC_DIRECTOR', 'DEPARTMENT_HEAD')"
    )
    public ResponseEntity<ResourceAssignment> assign(
            @Valid @RequestBody ResourceAssignmentDto dto) {

        ResourceAssignment result =
                resourceService.assignResource(dto);

        return ResponseEntity.ok(result);
    }
}