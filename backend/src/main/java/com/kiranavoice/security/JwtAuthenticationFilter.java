package com.kiranavoice.security;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CustomUserDetailsService
            customUserDetailsService;

    private final JwtAuthenticationEntryPoint
            authenticationEntryPoint;

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request
    ) {

        String path = request.getServletPath();

        return path.equals("/api/auth/login")
                || path.equals("/api/auth/register")
                || path.equals("/api/health")
                || "OPTIONS".equalsIgnoreCase(
                request.getMethod()
        );
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authorizationHeader =
                request.getHeader("Authorization");

        if (authorizationHeader == null
                || !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        String token =
                authorizationHeader.substring(7).trim();

        try {

            if (token.isBlank()) {

                throw new BadCredentialsException(
                        "JWT token is missing"
                );
            }

            Long userId =
                    jwtService.extractUserId(token);

            if (SecurityContextHolder
                    .getContext()
                    .getAuthentication() == null) {

                CustomUserDetails userDetails =
                        customUserDetailsService
                                .loadUserById(userId);

                if (!jwtService.isTokenValid(
                        token,
                        userDetails
                )) {

                    throw new BadCredentialsException(
                            "Invalid or expired JWT token"
                    );
                }

                UsernamePasswordAuthenticationToken
                        authenticationToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authenticationToken.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContext context =
                        SecurityContextHolder
                                .createEmptyContext();

                context.setAuthentication(
                        authenticationToken
                );

                SecurityContextHolder.setContext(
                        context
                );
            }

        } catch (
                JwtException
                | IllegalArgumentException
                | UsernameNotFoundException
                | BadCredentialsException ex
        ) {

            SecurityContextHolder.clearContext();

            authenticationEntryPoint.commence(
                    request,
                    response,
                    new BadCredentialsException(
                            "Invalid or expired authentication token",
                            ex
                    )
            );

            return;
        }

        filterChain.doFilter(
                request,
                response
        );
    }
}