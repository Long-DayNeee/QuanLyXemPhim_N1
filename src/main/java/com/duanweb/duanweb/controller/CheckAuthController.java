package com.duanweb.duanweb.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class CheckAuthController {

    @GetMapping("/api/check-auth")
    public Map<String, Object> checkAuth(HttpSession session) {
        Map<String, Object> response = new HashMap<>();

        String role = (String) session.getAttribute("role");
        String username = (String) session.getAttribute("username");

        if (role != null) {
            response.put("isLoggedIn", true);
            response.put("role", role);
            response.put("username", username);
            response.put("accountType", session.getAttribute("accountType"));
            response.put("accountId", getAccountId(session));
            response.put("fullName", session.getAttribute("fullName"));
            response.put("email", session.getAttribute("email"));
        } else {
            response.put("isLoggedIn", false);
        }

        return response; // Trả về dạng JSON cho Frontend
    }

    private Object getAccountId(HttpSession session) {
        Object accountId = session.getAttribute("accountId");
        return accountId != null ? accountId : session.getAttribute("accountID");
    }
}
