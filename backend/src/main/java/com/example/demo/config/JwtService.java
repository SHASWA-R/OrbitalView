package com.example.demo.config;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    @Value("${orbitview.jwt.secret}")
    private String secretKey;

    @Value("${orbitview.jwt.expiration}")
    private long jwtExpiration;


    /*
     * ============================================================
     * TOKEN GENERATION
     * ============================================================
     */

    public String generateToken(
            UserDetails userDetails) {

        return generateToken(
                new HashMap<>(),
                userDetails
        );
    }


    public String generateToken(
            Map<String, Object> extraClaims,
            UserDetails userDetails) {

        if (userDetails == null) {
            throw new IllegalArgumentException(
                    "User details are required"
            );
        }

        if (userDetails.getUsername() == null ||
                userDetails.getUsername().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Username is required"
            );
        }

        if (secretKey == null ||
                secretKey.trim().isEmpty()) {

            throw new IllegalStateException(
                    "orbitview.jwt.secret is not configured"
            );
        }

        if (jwtExpiration <= 0) {

            throw new IllegalStateException(
                    "orbitview.jwt.expiration must be greater than zero"
            );
        }

        Map<String, Object> claims =
                extraClaims == null
                        ? new HashMap<>()
                        : new HashMap<>(extraClaims);

        String username =
                userDetails
                        .getUsername()
                        .trim();

        Date issuedAt =
                new Date();

        Date expiration =
                new Date(
                        issuedAt.getTime()
                                + jwtExpiration
                );

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(issuedAt)
                .setExpiration(expiration)
                .signWith(
                        getSigningKey(),
                        SignatureAlgorithm.HS256
                )
                .compact();
    }


    /*
     * ============================================================
     * USERNAME
     * ============================================================
     */

    public String extractUsername(
            String token) {

        if (token == null ||
                token.trim().isEmpty()) {

            return null;
        }

        try {

            String username =
                    extractAllClaims(
                            token
                    ).getSubject();

            if (username == null) {
                return null;
            }

            username =
                    username.trim();

            return username.isEmpty()
                    ? null
                    : username;

        } catch (Exception exception) {

            return null;
        }
    }


    /*
     * ============================================================
     * CLAIM EXTRACTION
     * ============================================================
     */

    public <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver) {

        if (token == null ||
                token.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "JWT token is required"
            );
        }

        if (claimsResolver == null) {

            throw new IllegalArgumentException(
                    "Claims resolver is required"
            );
        }

        return claimsResolver.apply(
                extractAllClaims(token)
        );
    }


    /*
     * ============================================================
     * TOKEN VALIDATION
     * ============================================================
     */

    public boolean isTokenValid(
            String token,
            UserDetails userDetails) {

        if (token == null ||
                token.trim().isEmpty()) {

            return false;
        }

        if (userDetails == null) {

            return false;
        }

        if (userDetails.getUsername() == null ||
                userDetails.getUsername().trim().isEmpty()) {

            return false;
        }

        try {

            String username =
                    extractUsername(token);

            if (username == null ||
                    username.trim().isEmpty()) {

                return false;
            }

            String databaseUsername =
                    userDetails
                            .getUsername()
                            .trim();

            return username.equals(
                        databaseUsername
                    )
                    &&
                    !isTokenExpired(token);

        } catch (Exception exception) {

            return false;
        }
    }


    /*
     * ============================================================
     * FILTER COMPATIBILITY
     * ============================================================
     *
     * JwtFilter already calls:
     *
     * jwtService.validateToken(token, userDetails)
     *
     * Keep this method unchanged for compatibility.
     */

    public boolean validateToken(
            String token,
            UserDetails userDetails) {

        return isTokenValid(
                token,
                userDetails
        );
    }


    /*
     * ============================================================
     * EXPIRATION
     * ============================================================
     */

    public Date extractExpiration(
            String token) {

        return extractAllClaims(token)
                .getExpiration();
    }


    private boolean isTokenExpired(
            String token) {

        try {

            Date expiration =
                    extractExpiration(token);

            if (expiration == null) {
                return true;
            }

            return expiration.before(
                    new Date()
            );

        } catch (Exception exception) {

            return true;
        }
    }


    /*
     * ============================================================
     * JWT CLAIM PARSING
     * ============================================================
     */

    private Claims extractAllClaims(
            String token) {

        if (token == null ||
                token.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "JWT token is required"
            );
        }

        if (secretKey == null ||
                secretKey.trim().isEmpty()) {

            throw new IllegalStateException(
                    "orbitview.jwt.secret is not configured"
            );
        }

        return Jwts
                .parserBuilder()
                .setSigningKey(
                        getSigningKey()
                )
                .build()
                .parseClaimsJws(
                        token.trim()
                )
                .getBody();
    }


    /*
     * ============================================================
     * SIGNING KEY
     * ============================================================
     */

    private Key getSigningKey() {

        if (secretKey == null ||
                secretKey.trim().isEmpty()) {

            throw new IllegalStateException(
                    "orbitview.jwt.secret is not configured"
            );
        }

        try {

            byte[] keyBytes =
                    Decoders.BASE64.decode(
                            secretKey.trim()
                    );

            return Keys.hmacShaKeyFor(
                    keyBytes
            );

        } catch (IllegalArgumentException exception) {

            throw new IllegalStateException(
                    "orbitview.jwt.secret must be a valid Base64 encoded secret",
                    exception
            );
        }
    }
}