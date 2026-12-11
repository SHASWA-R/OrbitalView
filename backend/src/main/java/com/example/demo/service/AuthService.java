package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.config.JwtService;
import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.exception.EntityNotFoundException;
import com.example.demo.repository.SystemUserRepository;


@Service
public class AuthService {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    SystemUserRepository userRepository;

    @Autowired
    JwtService jwtService;

    @Transactional(readOnly = true)
    public AuthResponseDto authenticate(AuthRequestDto request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getUsername(),
                request.getPassword()
            )
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails);

        SystemUser user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new EntityNotFoundException(
                "User not found: " + request.getUsername()));

        return AuthResponseDto.builder()
            .token(token)
            .username(user.getUsername())
            .role(user.getRole().name())
            .departmentId(
                user.getDepartment() != null ? user.getDepartment().getId() : null
            )
            .build();
    }
}