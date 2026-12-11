package com.example.demo.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "projects")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Project {

    // =========================================================
    // PRIMARY KEY
    // =========================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =========================================================
    // PROJECT INFORMATION
    // =========================================================

    @Column(
        nullable = false,
        length = 150
    )
    private String title;

    @Column(
        length = 2000
    )
    private String description;

    // =========================================================
    // PROJECT STATUS
    // =========================================================

    @Enumerated(EnumType.STRING)
    @Column(
        nullable = false,
        length = 30
    )
    private ProjectStatus status = ProjectStatus.PROPOSED;

    // =========================================================
    // BUDGET
    // =========================================================

    @Column(
        name = "allocated_budget",
        nullable = false,
        precision = 19,
        scale = 2
    )
    private BigDecimal allocatedBudget;

    // =========================================================
    // PROJECT TIMELINE
    // =========================================================

    @Column(
        name = "start_date"
    )
    private LocalDate startDate;

    @Column(
        name = "end_date"
    )
    private LocalDate endDate;

    // =========================================================
    // DEPARTMENTS
    // =========================================================

    @ManyToMany
    @JoinTable(
        name = "project_departments",
        joinColumns = @JoinColumn(
            name = "project_id"
        ),
        inverseJoinColumns = @JoinColumn(
            name = "department_id"
        )
    )
    @JsonIgnoreProperties("projects")
    private List<Department> departments =
            new ArrayList<>();

    // =========================================================
    // MILESTONES
    // =========================================================

    @OneToMany(
        mappedBy = "project",
        cascade = CascadeType.ALL
    )
    @JsonIgnore
    private List<Milestone> milestones =
            new ArrayList<>();

    // =========================================================
    // CONVENIENCE METHODS
    // =========================================================

    public void addDepartment(
            Department department) {

        if (department == null) {
            return;
        }

        if (departments == null) {
            departments = new ArrayList<>();
        }

        if (!departments.contains(department)) {
            departments.add(department);
        }
    }

    public void removeDepartment(
            Department department) {

        if (departments == null ||
                department == null) {
            return;
        }

        departments.remove(department);
    }

    public void addMilestone(
            Milestone milestone) {

        if (milestone == null) {
            return;
        }

        if (milestones == null) {
            milestones = new ArrayList<>();
        }

        if (!milestones.contains(milestone)) {
            milestones.add(milestone);
        }

        milestone.setProject(this);
    }

    public void removeMilestone(
            Milestone milestone) {

        if (milestones == null ||
                milestone == null) {
            return;
        }

        milestones.remove(milestone);

        if (milestone.getProject() == this) {
            milestone.setProject(null);
        }
    }

    // =========================================================
    // STATUS HELPER
    // =========================================================

    public boolean isExpired() {

        return endDate != null &&
                endDate.isBefore(
                    LocalDate.now()
                );
    }

    public boolean isCompleted() {

        return ProjectStatus.COMPLETED
                .equals(status);
    }

    public boolean isCancelled() {

        return ProjectStatus.CANCELLED
                .equals(status);
    }

    public boolean isOnHold() {

        return ProjectStatus.ON_HOLD
                .equals(status);
    }

    public boolean isActive() {

        return ProjectStatus.ACTIVE
                .equals(status);
    }

    public boolean isProposed() {

        return ProjectStatus.PROPOSED
                .equals(status);
    }

    // =========================================================
    // SAFE STATUS RESOLUTION
    // =========================================================

    public void refreshExpiredStatus() {

        if (isExpired() &&
                status != ProjectStatus.COMPLETED &&
                status != ProjectStatus.CANCELLED) {

            status = ProjectStatus.EXPIRED;
        }
    }
}