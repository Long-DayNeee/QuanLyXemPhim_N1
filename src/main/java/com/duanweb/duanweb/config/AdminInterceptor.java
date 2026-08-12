package com.duanweb.duanweb.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class AdminInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        response.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        response.setHeader("Pragma", "no-cache");
        response.setDateHeader("Expires", 0);

        HttpSession session = request.getSession(false);
        String role = session == null ? null : (String) session.getAttribute("role");
        String accountType = session == null ? null : (String) session.getAttribute("accountType");
        boolean isAdmin = "ADMIN".equalsIgnoreCase(role)
                && (accountType == null || "ADMIN".equalsIgnoreCase(accountType));
        boolean adminApi = normalizedPath(request).startsWith("/api/admin");

        if (isAdmin) {
            return true;
        }

        if (adminApi) {
            response.setStatus(role == null
                    ? HttpServletResponse.SC_UNAUTHORIZED
                    : HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(role == null
                    ? "{\"error\":\"Vui lòng đăng nhập!\"}"
                    : "{\"error\":\"Bạn không có quyền thực hiện thao tác này!\"}");
            return false;
        }

        String errorMsg = URLEncoder.encode(
                role == null ? "Vui lòng đăng nhập!" : "Bạn không có quyền truy cập trang Admin!",
                StandardCharsets.UTF_8);
        String target = role == null ? "/Login/login.html?error=" : "/Home/index.html?error=";
        response.sendRedirect(request.getContextPath() + target + errorMsg);
        return false;
    }

    private String normalizedPath(HttpServletRequest request) {
        return request.getRequestURI()
                .substring(request.getContextPath().length())
                .toLowerCase();
    }
}
