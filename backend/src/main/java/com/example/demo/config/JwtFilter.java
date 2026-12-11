package com.example.demo.config;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.demo.repository.SystemUserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SystemUserRepository userRepository;


    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        final String method = request.getMethod();
        final String uri = request.getRequestURI();

        System.out.println();
        System.out.println("========================================");
        System.out.println(
                "JWT FILTER -> " +
                method +
                " " +
                uri
        );


        /*
         * ============================================================
         * CORS PREFLIGHT
         * ============================================================
         */

        if ("OPTIONS".equalsIgnoreCase(method)) {

            System.out.println(
                    "JWT FILTER -> OPTIONS request - bypassing JWT"
            );

            filterChain.doFilter(request, response);
            return;
        }


        /*
         * ============================================================
         * EXISTING AUTHENTICATION
         * ============================================================
         */

        if (SecurityContextHolder
                .getContext()
                .getAuthentication() != null) {

            System.out.println(
                    "JWT FILTER -> Existing authentication found"
            );

            filterChain.doFilter(request, response);
            return;
        }


        /*
         * ============================================================
         * READ AUTHORIZATION HEADER
         * ============================================================
         */

        final String authHeader =
                request.getHeader("Authorization");

        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {

            System.out.println(
                    "JWT FILTER -> No Bearer token"
            );

            filterChain.doFilter(request, response);
            return;
        }


        /*
         * ============================================================
         * EXTRACT TOKEN
         * ============================================================
         */

        final String token =
                authHeader.substring(7).trim();

        if (token.isEmpty()) {

            System.out.println(
                    "JWT FILTER -> Empty token"
            );

            filterChain.doFilter(request, response);
            return;
        }


        /*
         * ============================================================
         * PROCESS JWT
         * ============================================================
         */

        try {

            /*
             * ========================================================
             * EXTRACT USERNAME
             * ========================================================
             */

            final String extractedUsername =
                    jwtService.extractUsername(token);

            if (extractedUsername == null ||
                    extractedUsername.trim().isEmpty()) {

                System.out.println(
                        "JWT FILTER -> Username missing from token"
                );

                filterChain.doFilter(request, response);
                return;
            }

            /*
             * IMPORTANT:
             * username is final and is never reassigned.
             * Therefore it can safely be used inside the lambda below.
             */

            final String username =
                    extractedUsername.trim();

            System.out.println(
                    "JWT USERNAME = [" +
                    username +
                    "]"
            );


            /*
             * ========================================================
             * LOAD USER FROM DATABASE
             * ========================================================
             */

            final UserDetails userDetails =
                    userRepository
                            .findByUsername(username)
                            .orElseThrow(() ->
                                    new UsernameNotFoundException(
                                            "Username not found: " +
                                            username
                                    )
                            );

            System.out.println(
                    "USER FOUND = [" +
                    userDetails.getUsername() +
                    "]"
            );


            /*
             * ========================================================
             * VALIDATE JWT
             * ========================================================
             */

            final boolean valid =
                    jwtService.validateToken(
                            token,
                            userDetails
                    );

            System.out.println(
                    "JWT VALID = " +
                    valid
            );

            if (!valid) {

                System.out.println(
                        "JWT FILTER -> Invalid JWT"
                );

                filterChain.doFilter(request, response);
                return;
            }


            /*
             * ========================================================
             * GET USER AUTHORITIES
             * ========================================================
             */

            final Collection<? extends GrantedAuthority>
                    originalAuthorities =
                    userDetails.getAuthorities();

            System.out.println(
                    "ORIGINAL AUTHORITIES = " +
                    originalAuthorities
            );


            /*
             * ========================================================
             * NORMALIZE ROLES
             * ========================================================
             *
             * Example:
             *
             * PROJECT_MANAGER
             *
             * becomes:
             *
             * PROJECT_MANAGER
             * ROLE_PROJECT_MANAGER
             *
             * This supports both:
             *
             * hasAuthority("PROJECT_MANAGER")
             *
             * and:
             *
             * hasRole("PROJECT_MANAGER")
             */

            final Set<String> normalizedRoles =
                    new LinkedHashSet<>();

            for (GrantedAuthority authority :
                    originalAuthorities) {

                if (authority == null) {
                    continue;
                }

                String authorityName =
                        authority.getAuthority();

                if (authorityName == null) {
                    continue;
                }

                authorityName =
                        authorityName
                                .trim()
                                .toUpperCase();

                if (authorityName.isEmpty()) {
                    continue;
                }

                final String normalizedRole =
                        authorityName.startsWith("ROLE_")
                                ? authorityName.substring(5)
                                : authorityName;

                if (!normalizedRole.isEmpty()) {

                    normalizedRoles.add(
                            normalizedRole
                    );
                }
            }


            /*
             * ========================================================
             * CREATE SECURITY AUTHORITIES
             * ========================================================
             */

            final List<GrantedAuthority> authorities =
                    new ArrayList<>();

            for (String role :
                    normalizedRoles) {

                authorities.add(
                        new SimpleGrantedAuthority(
                                role
                        )
                );

                authorities.add(
                        new SimpleGrantedAuthority(
                                "ROLE_" + role
                        )
                );
            }


            /*
             * ========================================================
             * REMOVE DUPLICATES
             * ========================================================
             */

            final List<GrantedAuthority>
                    distinctAuthorities =
                    authorities.stream()
                            .distinct()
                            .toList();

            System.out.println(
                    "NORMALIZED AUTHORITIES = " +
                    distinctAuthorities
            );


            /*
             * ========================================================
             * CREATE AUTHENTICATION
             * ========================================================
             */

            final UsernamePasswordAuthenticationToken
                    authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            distinctAuthorities
                    );


            /*
             * ========================================================
             * REQUEST DETAILS
             * ========================================================
             */

            authentication.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );


            /*
             * ========================================================
             * STORE AUTHENTICATION
             * ========================================================
             */

            SecurityContextHolder
                    .getContext()
                    .setAuthentication(
                            authentication
                    );


            /*
             * ========================================================
             * DEBUG INFORMATION
             * ========================================================
             */

            System.out.println(
                    "SECURITY CONTEXT = AUTHENTICATED"
            );

            System.out.println(
                    "AUTHENTICATED USER = " +
                    authentication.getName()
            );

            System.out.println(
                    "AUTHENTICATED AUTHORITIES = " +
                    authentication.getAuthorities()
            );

            System.out.println(
                    "IS AUTHENTICATED = " +
                    authentication.isAuthenticated()
            );

        } catch (UsernameNotFoundException exception) {

            System.out.println(
                    "JWT FILTER -> USER NOT FOUND: " +
                    exception.getMessage()
            );

        } catch (Exception exception) {

            System.out.println(
                    "JWT FILTER -> ERROR: " +
                    exception.getClass()
                            .getSimpleName() +
                    " - " +
                    exception.getMessage()
            );
        }


        /*
         * ============================================================
         * CONTINUE FILTER CHAIN
         * ============================================================
         */

        System.out.println(
                "JWT FILTER -> Continuing filter chain"
        );

        System.out.println(
                "========================================"
        );

        filterChain.doFilter(
                request,
                response
        );
    }
}