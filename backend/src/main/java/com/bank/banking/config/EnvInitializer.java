package com.bank.banking.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.MapPropertySource;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

public class EnvInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    
    @Override
    public void initialize(ConfigurableApplicationContext context) {
        try {
            Dotenv dotenv = Dotenv.configure()
                    .ignoreIfMissing()
                    .load();
            
            if (dotenv != null) {
                Map<String, Object> props = new HashMap<>();
                
                props.put("db.host", Objects.requireNonNullElse(dotenv.get("DB_HOST"), "localhost"));
                props.put("db.port", Objects.requireNonNullElse(dotenv.get("DB_PORT"), "5432"));
                props.put("db.name", Objects.requireNonNullElse(dotenv.get("DB_NAME"), "banking_db_ai"));
                props.put("db.username", Objects.requireNonNullElse(dotenv.get("DB_USERNAME"), "postgres"));
                props.put("db.password", Objects.requireNonNullElse(dotenv.get("DB_PASSWORD"), "system"));
                
                props.put("admin.username", Objects.requireNonNullElse(dotenv.get("ADMIN_USERNAME"), "admin"));
                props.put("admin.password", Objects.requireNonNullElse(dotenv.get("ADMIN_PASSWORD"), "admin123"));
                
                props.put("jwt.secret", Objects.requireNonNullElse(dotenv.get("JWT_SECRET"), "YourSuperSecretKeyForJWTTokenGenerationMustBeAtLeast256BitsLong123"));
                props.put("jwt.expiration", Objects.requireNonNullElse(dotenv.get("JWT_EXPIRATION"), "86400000"));
                
                props.put("cors.origin", Objects.requireNonNullElse(dotenv.get("CORS_ALLOWED_ORIGIN"), "http://localhost:5173"));
                
                context.getEnvironment().getPropertySources().addFirst(new MapPropertySource("dotenv", props));
                
                System.out.println("[ENV] Loaded from .env file - DB: " + props.get("db.name"));
            }
        } catch (Exception e) {
            System.out.println("[ENV] Using default config: " + e.getMessage());
        }
    }
}