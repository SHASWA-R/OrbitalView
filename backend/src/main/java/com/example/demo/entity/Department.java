package com.example.demo.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "departments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true,nullable = false)
    private String name;

    @Column(unique = true,nullable = false,length = 10)
    private String code;

    @Column(name = "total_annual_budget",nullable = false)
    private BigDecimal totalAnnualBudget;

    @Column(name = "remaining_budget",nullable = false)
    private BigDecimal remainingBudget;

    private LocalDateTime createdAt;

    @ManyToMany(mappedBy = "departments")
    @JsonIgnore
    private List<Project> projects;

    @OneToMany(mappedBy = "department")
    @JsonIgnore
    private List<SystemUser> employees;
}
