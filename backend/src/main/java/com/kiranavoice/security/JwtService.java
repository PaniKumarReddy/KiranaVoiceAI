package com.kiranavoice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import jakarta.annotation.PostConstruct;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService {

    private static final Logger logger =
            LoggerFactory.getLogger(JwtService.class);

    private static final String ISSUER = "KiranaVoiceAI";

    @Value("${app.jwt.secret:}")
    private String configuredSecret;

    @Value("${app.jwt.expiration-ms:86400000}")
    private long expirationMs;

    private SecretKey signingKey;

    @PostConstruct
    public void initialize() {

        if (expirationMs <= 0) {

            throw new IllegalStateException(
                    "JWT expiration must be greater than zero"
            );
        }

        if (configuredSecret == null
                || configuredSecret.isBlank()) {

            signingKey = Jwts.SIG.HS256.key().build();

            logger.info(
                    "Temporary JWT signing key initialized. "
                            + "Tokens will expire after backend restart."
            );

        } else {

            byte[] keyBytes =
                    Decoders.BASE64.decode(
                            configuredSecret.trim()
                    );

            if (keyBytes.length < 32) {

                throw new IllegalStateException(
                        "JWT_SECRET must contain at least "
                                + "32 bytes after Base64 decoding"
                );
            }

            signingKey = Keys.hmacShaKeyFor(keyBytes);

            logger.info(
                    "JWT signing key initialized from configuration"
            );
        }
    }

    // GENERATE TOKEN

    public String generateToken(
            CustomUserDetails userDetails
    ) {

        Map<String, Object> claims = new HashMap<>();

        claims.put(
                "role",
                "OWNER"
        );

        Date now = new Date();

        Date expiration = new Date(
                now.getTime() + expirationMs
        );

        return Jwts.builder()
                .claims(claims)
                .subject(
                        String.valueOf(
                                userDetails.getUserId()
                        )
                )
                .issuer(ISSUER)
                .issuedAt(now)
                .expiration(expiration)
                .signWith(signingKey)
                .compact();
    }

    // EXTRACT CLAIMS

    private Claims extractAllClaims(String token) {

        return Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(ISSUER)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // EXTRACT USER ID

    public Long extractUserId(String token) {

        return Long.valueOf(
                extractAllClaims(token).getSubject()
        );
    }

    // EXTRACT EXPIRATION

    public Date extractExpiration(String token) {

        return extractAllClaims(token)
                .getExpiration();
    }

    // CHECK TOKEN EXPIRATION

    public boolean isTokenExpired(String token) {

        return extractExpiration(token)
                .before(new Date());
    }

    // VALIDATE TOKEN

    public boolean isTokenValid(
            String token,
            CustomUserDetails userDetails
    ) {

        try {

            Long userId = extractUserId(token);

            return userId.equals(
                    userDetails.getUserId()
            )
                    && !isTokenExpired(token)
                    && userDetails.isEnabled()
                    && userDetails.isAccountNonLocked()
                    && userDetails.isAccountNonExpired()
                    && userDetails.isCredentialsNonExpired();

        } catch (JwtException | IllegalArgumentException ex) {

            return false;
        }
    }

    // TOKEN VALIDITY IN MILLISECONDS

    public long getExpirationMs() {

        return expirationMs;
    }

    // TOKEN VALIDITY IN SECONDS

    public long getExpirationSeconds() {

        return expirationMs / 1000;
    }
}