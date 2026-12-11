package com.example.demo.controller;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.config.ProjectStatusScheduler;
import com.example.demo.dto.ProjectCreationDto;
import com.example.demo.entity.Project;
import com.example.demo.service.ProjectManagementService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectManagementService projectService;
    private final ProjectStatusScheduler projectStatusScheduler;

    public ProjectController(
            ProjectManagementService projectService,
            ProjectStatusScheduler projectStatusScheduler) {

        this.projectService =
            projectService;

        this.projectStatusScheduler =
            projectStatusScheduler;
    }

    // =========================================================
    // GET ALL PROJECTS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Project>> getAll() {

        List<Project> projects =
            projectService
                .getAllProjects(
                    PageRequest.of(
                        0,
                        Integer.MAX_VALUE
                    )
                )
                .getContent();

        return ResponseEntity.ok(projects);
    }

    // =========================================================
    // CREATE PROJECT
    // =========================================================

    @PostMapping
    @PreAuthorize(
        "hasAnyAuthority(" +
        "'STRATEGIC_DIRECTOR'," +
        "'ROLE_STRATEGIC_DIRECTOR'," +
        "'DEPARTMENT_HEAD'," +
        "'ROLE_DEPARTMENT_HEAD'," +
        "'PROJECT_MANAGER'," +
        "'ROLE_PROJECT_MANAGER'" +
        ")"
    )
    public ResponseEntity<Project> create(
            @Valid @RequestBody
            ProjectCreationDto dto) {

        Project project =
            projectService.initiateProject(dto);

        return ResponseEntity.ok(project);
    }

    // =========================================================
    // UPDATE PROJECT
    // =========================================================

    @PutMapping("/{id}")
    @PreAuthorize(
        "hasAnyAuthority(" +
        "'STRATEGIC_DIRECTOR'," +
        "'ROLE_STRATEGIC_DIRECTOR'," +
        "'DEPARTMENT_HEAD'," +
        "'ROLE_DEPARTMENT_HEAD'," +
        "'PROJECT_MANAGER'," +
        "'ROLE_PROJECT_MANAGER'" +
        ")"
    )
    public ResponseEntity<Project> update(
            @PathVariable Long id,
            @Valid @RequestBody
            ProjectCreationDto dto) {

        Project project =
            projectService.updateProject(
                id,
                dto
            );

        return ResponseEntity.ok(project);
    }

    // =========================================================
    // DELETE PROJECT
    // =========================================================

    @DeleteMapping("/{id}")
    @PreAuthorize(
        "hasAnyAuthority(" +
        "'STRATEGIC_DIRECTOR'," +
        "'ROLE_STRATEGIC_DIRECTOR'," +
        "'DEPARTMENT_HEAD'," +
        "'ROLE_DEPARTMENT_HEAD'," +
        "'PROJECT_MANAGER'," +
        "'ROLE_PROJECT_MANAGER'" +
        ")"
    )
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        projectService.deleteProject(id);

        return ResponseEntity.ok().build();
    }

    // =========================================================
    // MANUAL STATUS REFRESH
    // =========================================================

    @PostMapping("/check-statuses")
    @PreAuthorize(
        "hasAnyAuthority(" +
        "'STRATEGIC_DIRECTOR'," +
        "'ROLE_STRATEGIC_DIRECTOR'," +
        "'DEPARTMENT_HEAD'," +
        "'ROLE_DEPARTMENT_HEAD'," +
        "'PROJECT_MANAGER'," +
        "'ROLE_PROJECT_MANAGER'" +
        ")"
    )
    public ResponseEntity<Void> triggerStatusCheck() {

        projectStatusScheduler
            .checkExpiredProjects();

        return ResponseEntity.ok().build();
    }
}