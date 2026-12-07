package com.restaurant.restaurant_system.controller;

import com.restaurant.restaurant_system.security.JwtService;
import com.restaurant.restaurant_system.security.Rol;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtService jwtService;

    // Staff credentials come from environment variables
    // (ADMIN_*, CAMARERO_*, COCINA_* in application.properties)
    private final Map<Rol, String[]> credenciales;

    public AuthController(JwtService jwtService,
                          @Value("${app.admin.username}") String adminUsername,
                          @Value("${app.admin.password}") String adminPassword,
                          @Value("${app.camarero.username}") String camareroUsername,
                          @Value("${app.camarero.password}") String camareroPassword,
                          @Value("${app.cocina.username}") String cocinaUsername,
                          @Value("${app.cocina.password}") String cocinaPassword) {
        this.jwtService = jwtService;
        this.credenciales = Map.of(
                Rol.ADMIN, new String[]{adminUsername, adminPassword},
                Rol.CAMARERO, new String[]{camareroUsername, camareroPassword},
                Rol.COCINA, new String[]{cocinaUsername, cocinaPassword}
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username != null && password != null) {
            for (Map.Entry<Rol, String[]> entry : credenciales.entrySet()) {
                String[] cred = entry.getValue();
                if (iguales(cred[0], username) && iguales(cred[1], password)) {
                    Rol rol = entry.getKey();
                    String token = jwtService.generateToken(username, rol);
                    return ResponseEntity.ok(Map.of("token", token, "rol", rol.name()));
                }
            }
        }

        // Return 401 if credentials are wrong
        return ResponseEntity.status(401).body(Map.of("error", "Credenciales incorrectas"));
    }

    // Constant-time comparison to avoid timing attacks
    private static boolean iguales(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8));
    }
}
