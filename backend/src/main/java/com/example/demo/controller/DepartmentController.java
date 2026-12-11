package com.example.demo.controller;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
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

import com.example.demo.entity.Department;
import com.example.demo.repository.DepartmentRepository;
import com.example.demo.service.DepartmentService;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    @Autowired
    DepartmentService departmentService;

    @Autowired
    DepartmentRepository departmentRepository;

    private Map<String, Object> toMap(Department d) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", d.getId());
        map.put("name", d.getName());
        map.put("code", d.getCode());
        map.put("totalAnnualBudget", d.getTotalAnnualBudget());
        map.put("remainingBudget", d.getRemainingBudget());
        map.put("createdAt", d.getCreatedAt());
        return map;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll() {
        List<Map<String, Object>> result = departmentRepository.findAll()
            .stream()
            .map(this::toMap)
            .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        Department result = departmentService.getDepartmentById(id);
        return ResponseEntity.ok(toMap(result));
    }

    @PostMapping
    @PreAuthorize("hasRole('STRATEGIC_DIRECTOR')")
    public ResponseEntity<Map<String, Object>> create(@RequestBody Department department) {
        Department result = departmentService.createDepartment(department);
        return ResponseEntity.ok(toMap(result));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('STRATEGIC_DIRECTOR')")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id,
        @RequestBody Department updated) {
        Department result = departmentService.updateDepartment(id, updated);
        return ResponseEntity.ok(toMap(result));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STRATEGIC_DIRECTOR')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/budget")
    @PreAuthorize("hasRole('STRATEGIC_DIRECTOR')")
    public ResponseEntity<Map<String, Object>> updateBudget(@PathVariable Long id,
        @RequestBody Map<String, BigDecimal> payload) {
        BigDecimal newBudget = payload.get("totalAnnualBudget");
        Department result = departmentService.updateBudget(id, newBudget);
        return ResponseEntity.ok(toMap(result));
    }
}