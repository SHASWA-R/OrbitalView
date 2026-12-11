package com.example.demo.dto;

import com.example.demo.entity.Milestone;

import lombok.Data;

@Data
public class MilestoneUpdateDto {
    private Long id;
    private Milestone status;
    
}
