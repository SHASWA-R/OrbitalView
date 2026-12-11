


package com.example.demo.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Department;
import com.example.demo.entity.Project;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.ProjectStatus;
// import com.example.demo.exception.EntityNotFoundException;
import com.example.demo.repository.DepartmentRepository;
import com.example.demo.repository.ProjectRepository;
import com.example.demo.repository.SystemUserRepository;

@Service
public class DepartmentService {

    @Autowired
    DepartmentRepository departmentRepository;

    @Autowired
    SystemUserRepository userRepository;

    @Autowired
    ProjectRepository projectRepository;

    @Transactional(readOnly = true)
    public Page<Department> getAllDepartments(Pageable pageable) {
        return departmentRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Department getDepartmentById(Long id) {
        return departmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Department not found"));
    }

    // @Transactional
    // public Department createDepartment(Department department) {
    //     departmentRepository.findByCode(department.getCode()).ifPresent(d -> {
    //         throw new RuntimeException("Department code already exists");
    //     });
    //     department.setRemainingBudget(department.getTotalAnnualBudget());
    //     return departmentRepository.save(department);
    // }
    @Transactional
    public Department createDepartment(Department department) {
        department.setRemainingBudget(department.getTotalAnnualBudget());
        return departmentRepository.save(department);
    }

    @Transactional
    public Department updateDepartment(Long id, Department updated) {
        Department dept = getDepartmentById(id);
        dept.setName(updated.getName());
        dept.setCode(updated.getCode());
        dept.setTotalAnnualBudget(updated.getTotalAnnualBudget());
        recalculateRemainingBudget(dept);
        return departmentRepository.save(dept);
    }

    @Transactional
    public Department updateBudget(Long id, BigDecimal newBudget) {
        Department dept = getDepartmentById(id);
        dept.setTotalAnnualBudget(newBudget);
        recalculateRemainingBudget(dept);
        return departmentRepository.save(dept);
    }

    private void recalculateRemainingBudget(Department dept) {
        if (dept.getProjects() == null) {
            dept.setRemainingBudget(dept.getTotalAnnualBudget());
            return;
        }
        BigDecimal spent = dept.getProjects().stream()
            .filter(p -> p.getStatus() != ProjectStatus.CANCELLED)
            .map(Project::getAllocatedBudget)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        dept.setRemainingBudget(dept.getTotalAnnualBudget().subtract(spent));
    }

    @Transactional
    public void deleteDepartment(Long id) {
        Department dept = getDepartmentById(id);

        // user unassignment
        if (dept.getEmployees() != null) {
            for (SystemUser user : dept.getEmployees()) {
                user.setDepartment(null);
                userRepository.save(user);
            }
        }

        // project cleanup
        if (dept.getProjects() != null) {
            List<Project> projects = new ArrayList<>(dept.getProjects());
            for (Project project : projects) {
                projectRepository.delete(project);
            }
        }

        // entity removal
        departmentRepository.delete(dept);
    }
}


