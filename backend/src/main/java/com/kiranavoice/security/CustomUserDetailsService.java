package com.kiranavoice.security;

import com.kiranavoice.entity.User;
import com.kiranavoice.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService
        implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String identifier)
            throws UsernameNotFoundException {

        if (identifier == null || identifier.isBlank()) {

            throw new UsernameNotFoundException(
                    "Invalid login credentials"
            );
        }

        String value = identifier.trim();

        User user;

        if (value.contains("@")) {

            user = userRepository
                    .findByEmailIgnoreCase(value)
                    .orElseThrow(() ->
                            new UsernameNotFoundException(
                                    "Invalid login credentials"
                            )
                    );

        } else {

            user = userRepository
                    .findByPhoneNumber(value)
                    .orElseThrow(() ->
                            new UsernameNotFoundException(
                                    "Invalid login credentials"
                            )
                    );
        }

        return new CustomUserDetails(user);
    }

    @Transactional(readOnly = true)
    public CustomUserDetails loadUserById(Long userId) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "User not found"
                        )
                );

        return new CustomUserDetails(user);
    }
}