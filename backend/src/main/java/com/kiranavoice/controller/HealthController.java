package com.kiranavoice.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public Map<String, Object> healthCheck() {

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("success", true);

        response.put(
                "application",
                "KiranaVoice AI"
        );

        response.put(
                "status",
                "UP"
        );

        response.put(
                "message",
                "KiranaVoice AI Backend is running successfully"
        );

        response.put(
                "version",
                "1.0.0"
        );

        response.put(
                "timestamp",
                LocalDateTime.now()
        );

        return response;
    }
}