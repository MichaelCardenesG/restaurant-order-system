package com.restaurant.restaurant_system.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

@Service
public class JwtService {

    // Secret key used to sign and verify tokens (from JWT_SECRET env var)
    private final String secret;
    private static final long EXPIRATION_MS = 86400000; // 24 hours

    public JwtService(@Value("${app.jwt.secret}") String secret) {
        if (secret.getBytes().length < 32) {
            throw new IllegalStateException("JWT_SECRET must be at least 32 characters long");
        }
        this.secret = secret;
    }

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    // Generate a JWT token for the given username and role
    public String generateToken(String username, Rol rol) {
        return Jwts.builder()
                .setSubject(username)
                .claim("rol", rol.name())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_MS))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Extract username from token
    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    // Extract role from token (null for old tokens without a role)
    public Rol extractRol(String token) {
        String rol = extractClaims(token).get("rol", String.class);
        if (rol == null) return null;
        try {
            return Rol.valueOf(rol);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    // Validate token - check signature and expiration
    public boolean isTokenValid(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private Claims extractClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
