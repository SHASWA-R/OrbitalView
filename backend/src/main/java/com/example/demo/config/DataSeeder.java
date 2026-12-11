package com.example.demo.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.demo.entity.SystemUser;
import com.example.demo.entity.UserRole;
import com.example.demo.repository.SystemUserRepository;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    SystemUserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {

            // 1. Strategic Director
            SystemUser director = new SystemUser();
            director.setUsername("director");
            director.setEmail("director@orbitview.com");
            director.setPassword(passwordEncoder.encode("password"));
            director.setRole(UserRole.STRATEGIC_DIRECTOR);
            userRepository.save(director);

            // 2. Project Manager
            SystemUser pm = new SystemUser();
            pm.setUsername("pm_user");
            pm.setEmail("pm@orbitview.com");
            pm.setPassword(passwordEncoder.encode("password"));
            pm.setRole(UserRole.PROJECT_MANAGER);
            userRepository.save(pm);

            System.out.println("DataSeeder: Users seeded successfully.");
        } else {
            System.out.println("DataSeeder: Users already exist, skipping.");
        }
    }
}