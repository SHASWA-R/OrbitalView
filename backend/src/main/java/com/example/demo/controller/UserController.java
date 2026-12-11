package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.SystemUser;
import com.example.demo.repository.SystemUserRepository;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    SystemUserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<SystemUser>> getAllUser(){
        List<SystemUser> result = userRepository.findAll();
        return ResponseEntity.ok(result);
    }

    
}
