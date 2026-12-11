package com.example.demo.entity;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.Set;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "system_users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SystemUser implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        unique = true,
        nullable = false,
        length = 100
    )
    private String username;

    @Column(
        unique = true,
        nullable = false,
        length = 150
    )
    private String email;

    @JsonIgnore
    @Column(
        name = "password_hash",
        nullable = false
    )
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    @ManyToOne
    @JoinColumn(name = "department_id")
    @JsonIgnore
    private Department department;


    /*
     * ============================================================
     * SPRING SECURITY AUTHORITIES
     * ============================================================
     *
     * Each user receives both:
     *
     * PROJECT_MANAGER
     * ROLE_PROJECT_MANAGER
     *
     * This supports both:
     *
     * hasAuthority("PROJECT_MANAGER")
     * hasRole("PROJECT_MANAGER")
     *
     * The same approach applies to all five OrbitView roles.
     */

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        if (role == null) {
            return Set.of();
        }

        String roleName = role.name()
                .trim()
                .toUpperCase();

        String normalizedRole = roleName.startsWith("ROLE_")
                ? roleName.substring("ROLE_".length())
                : roleName;

        Set<GrantedAuthority> authorities =
                new LinkedHashSet<>();

        authorities.add(
                new SimpleGrantedAuthority(
                        normalizedRole
                )
        );

        authorities.add(
                new SimpleGrantedAuthority(
                        "ROLE_" + normalizedRole
                )
        );

        return authorities;
    }


    /*
     * ============================================================
     * USERNAME
     * ============================================================
     */

    @Override
    public String getUsername() {
        return username;
    }


    /*
     * ============================================================
     * PASSWORD
     * ============================================================
     */

    @Override
    public String getPassword() {
        return password;
    }


    /*
     * ============================================================
     * ACCOUNT STATUS
     * ============================================================
     *
     * These methods currently keep accounts active.
     * They can later be connected to database flags if OrbitView
     * introduces account suspension or expiration functionality.
     */

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}