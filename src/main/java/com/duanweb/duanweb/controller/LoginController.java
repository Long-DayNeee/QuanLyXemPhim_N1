package com.duanweb.duanweb.controller;

import com.duanweb.duanweb.Service.AuthService;
import com.duanweb.duanweb.model.AdminAccount;
import com.duanweb.duanweb.model.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Controller
public class LoginController {

    @Autowired
    private AuthService authService;

    @GetMapping("/login")
    public String loginPage() {
        return "forward:/Login/login.html";
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {

        if (session != null) {
            session.invalidate();
        }

        return "redirect:/Login/login.html?message=" + encode("Đã đăng xuất");
    }

    @PostMapping("/login")
    public String login(
            @RequestParam(required = false) String identifier,
            @RequestParam(required = false) String password,
            HttpServletRequest request) {

        identifier = identifier == null ? "" : identifier.trim();
        password = password == null ? "" : password.trim();

        if (identifier.isEmpty() || password.isEmpty()) {
            return "redirect:/Login/login.html?error="
                    + encode("Vui lòng nhập đầy đủ thông tin!");
        }

        //======================
        // Đăng nhập bảng USER
        //======================

        User user = authService.login(identifier, password);

        if (user != null) {
            HttpSession session = createAuthenticatedSession(request);
            String role = user.getRole() == null || user.getRole().isBlank()
                    ? "USER"
                    : user.getRole();

            session.setAttribute("accountType", "USER");
            session.setAttribute("accountId", user.getId());
            session.setAttribute("role", role);
            session.setAttribute("username", user.getUsername());
            session.setAttribute("fullName", user.getFullName());
            session.setAttribute("email", user.getEmail());
            session.setMaxInactiveInterval(60 * 60);

            if ("ADMIN".equalsIgnoreCase(role)) {
                return "redirect:/Admin/QuanLyPhim.html";
            }

            return "redirect:/Home/index.html?welcome=1";
        }

        //=========================
        // Đăng nhập bảng ADMINACCOUNT
        //=========================

        AdminAccount admin = authService.loginAdmin(identifier, password);

        if (admin != null) {
            HttpSession session = createAuthenticatedSession(request);

            session.setAttribute("accountType", "ADMIN");
            session.setAttribute("accountId", admin.getAccountID());
            session.setAttribute("role", "ADMIN");
            session.setAttribute("username", admin.getUsername());
            session.setAttribute("fullName", admin.getFullName());
            session.setAttribute("email", admin.getEmail());
            session.setAttribute("accountID", admin.getAccountID());
            session.setMaxInactiveInterval(60 * 60);

            return "redirect:/Admin/QuanLyPhim.html";
        }

        return "redirect:/Login/login.html?error="
                + encode("Sai Email hoặc Tên đăng nhập, hoặc mật khẩu!");
    }

    private HttpSession createAuthenticatedSession(HttpServletRequest request) {
        HttpSession existingSession = request.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }
        return request.getSession(true);
    }

    private String encode(String text) {
        return URLEncoder.encode(text, StandardCharsets.UTF_8);
    }
}
