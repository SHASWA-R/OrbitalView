// package com.example.demo.controller;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RestController;

// import com.example.demo.dto.AuthRequestDto;
// import com.example.demo.dto.AuthResponseDto;
// import com.example.demo.service.AuthService;

// @RestController
// @RequestMapping("/api/auth")
// public class AuthController {

//     @Autowired
//     AuthService authService;

//     @PostMapping("/login")
//     public ResponseEntity<AuthResponseDto> login(@RequestBody AuthRequestDto request) {
//         return ResponseEntity.ok(authService.authenticate(request));
//     }
// }
// package com.example.demo.controller;

// import java.util.HashMap;
// import java.util.Map;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.http.ResponseEntity;
// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RestController;

// import com.example.demo.dto.AuthRequestDto;
// import com.example.demo.dto.AuthResponseDto;
// import com.example.demo.entity.SystemUser;
// import com.example.demo.entity.UserRole;
// import com.example.demo.repository.SystemUserRepository;
// import com.example.demo.service.AuthService;

// @RestController
// @RequestMapping("/api/auth")
// public class AuthController {

//     @Autowired
//     AuthService authService;

//     @Autowired
//     SystemUserRepository userRepository;

//     @Autowired
//     PasswordEncoder passwordEncoder;

//     @PostMapping("/login")
//     public ResponseEntity<AuthResponseDto> login(@RequestBody AuthRequestDto request) {
//         return ResponseEntity.ok(authService.authenticate(request));
//     }

//     @PostMapping("/register")
//     public ResponseEntity<Map<String, String>> register(@RequestBody Map<String, String> body) {
//         Map<String, String> response = new HashMap<>();

//         if (userRepository.findByUsername(body.get("username")).isPresent()) {
//             response.put("error", "Username already exists");
//             return ResponseEntity.badRequest().body(response);
//         }

//         SystemUser user = new SystemUser();
//         user.setUsername(body.get("username"));
//         user.setEmail(
//             body.get("email") != null
//                 ? body.get("email")
//                 : body.get("username") + "@orbitview.com"
//         );
//         user.setPassword(passwordEncoder.encode(body.get("password")));

//         String roleStr = body.get("role");
//         try {
//             user.setRole(UserRole.valueOf(roleStr));
//         } catch (Exception e) {
//             user.setRole(UserRole.RESOURCE_CONTRIBUTOR);
//         }

//         userRepository.save(user);
//         response.put("message", "User registered successfully");
//         return ResponseEntity.ok(response);
//     }
// }
package com.example.demo.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.entity.SystemUser;
import com.example.demo.entity.UserRole;
import com.example.demo.repository.SystemUserRepository;
import com.example.demo.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    AuthService authService;

    @Autowired
    SystemUserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@RequestBody AuthRequestDto request) {
        return ResponseEntity.ok(authService.authenticate(request));
    }

    @Operation(
        summary = "Register a new user",
        description = "Creates a new OrbitView user account.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            required = true,
            content = @Content(
                mediaType = "application/json",
                examples = {
                    @ExampleObject(
                        name = "User Registration",
                        summary = "Registration request",
                        value = """
                        {
                          "username": "director1",
                          "email": "director@orbitview.com",
                          "password": "123456",
                          "role": "STRATEGIC_DIRECTOR"
                        }
                        """
                    )
                }
            )
        )
    )
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(
            @RequestBody Map<String, String> body) {

        Map<String, String> response = new HashMap<>();

        String username = body.get("username");
        String email = body.get("email");
        String password = body.get("password");
        String roleStr = body.get("role");

        if (username == null || username.trim().isEmpty()) {
            response.put("error", "Username is required");
            return ResponseEntity.badRequest().body(response);
        }

        if (password == null || password.isEmpty()) {
            response.put("error", "Password is required");
            return ResponseEntity.badRequest().body(response);
        }

        username = username.trim();

        if (email != null) {
            email = email.trim();
        }

        if (userRepository.findByUsername(username).isPresent()) {
            response.put("error", "Username already exists");
            return ResponseEntity.badRequest().body(response);
        }

        if (email == null || email.isEmpty()) {
            email = username + "@orbitview.com";
        }

        SystemUser user = new SystemUser();

        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));

        try {
            if (roleStr == null || roleStr.trim().isEmpty()) {
                user.setRole(UserRole.RESOURCE_CONTRIBUTOR);
            } else {
                user.setRole(UserRole.valueOf(roleStr.trim().toUpperCase()));
            }
        } catch (Exception e) {
            user.setRole(UserRole.RESOURCE_CONTRIBUTOR);
        }

        userRepository.save(user);

        response.put("message", "User registered successfully");

        return ResponseEntity.ok(response);
    }
}