package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Milestone;

@Repository
public interface MilestoneRepository extends JpaRepository<Milestone,Long> {
    List<Milestone> findByProjectId(Long projectId);
    
}
