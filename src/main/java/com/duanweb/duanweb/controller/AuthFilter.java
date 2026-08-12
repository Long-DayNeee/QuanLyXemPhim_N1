package com.duanweb.duanweb.controller;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
@Order(1)
@WebFilter(urlPatterns = "/*")
public class AuthFilter implements Filter {

    @Override
    public void init(FilterConfig filterConfig) {
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse resp = (HttpServletResponse) response;

        resp.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        resp.setHeader("Pragma", "no-cache");
        resp.setDateHeader("Expires", 0);

        String path = normalizedPath(req);
        HttpSession session = req.getSession(false);
        String role = session == null ? null : (String) session.getAttribute("role");

        boolean isAdminApi = path.equals("/api/admin") || path.startsWith("/api/admin/");
        boolean isAdminPage = path.equals("/admin") || path.startsWith("/admin/");
        if (isAdminApi || isAdminPage) {
            if (authorizeAdmin(req, resp, session, role, isAdminApi)) {
                chain.doFilter(request, response);
            }
            return;
        }

        if (isStaticResource(path) || isPublicPath(path)) {
            chain.doFilter(request, response);
            return;
        }

        if (role != null) {
            chain.doFilter(request, response);
            return;
        }

        if (path.startsWith("/api/")) {
            writeJsonError(resp, HttpServletResponse.SC_UNAUTHORIZED, "Vui lòng đăng nhập!");
            return;
        }
        redirectToLogin(req, resp);
    }

    private boolean authorizeAdmin(
            HttpServletRequest request,
            HttpServletResponse response,
            HttpSession session,
            String role,
            boolean adminApi) throws IOException {
        if (role == null) {
            if (adminApi) {
                writeJsonError(response, HttpServletResponse.SC_UNAUTHORIZED, "Vui lòng đăng nhập!");
            } else {
                redirectToLogin(request, response);
            }
            return false;
        }

        if (isAdminSession(session)) {
            return true;
        }

        if (adminApi) {
            writeJsonError(response, HttpServletResponse.SC_FORBIDDEN,
                    "Bạn không có quyền thực hiện thao tác này!");
        } else {
            response.sendRedirect(request.getContextPath() + "/Home/index.html?error="
                    + encode("Bạn không có quyền truy cập trang Admin!"));
        }
        return false;
    }

    private boolean isAdminSession(HttpSession session) {
        if (session == null) {
            return false;
        }
        String role = (String) session.getAttribute("role");
        String accountType = (String) session.getAttribute("accountType");
        return "ADMIN".equalsIgnoreCase(role)
                && (accountType == null || "ADMIN".equalsIgnoreCase(accountType));
    }

    private boolean isStaticResource(String path) {
        return path.endsWith(".png") || path.endsWith(".jpg") || path.endsWith(".jpeg")
                || path.endsWith(".gif") || path.endsWith(".svg") || path.endsWith(".ico")
                || path.endsWith(".css") || path.endsWith(".js") || path.endsWith(".mp4")
                || path.endsWith(".woff") || path.endsWith(".woff2") || path.endsWith(".ttf")
                || path.endsWith(".html") || path.endsWith(".htm");
    }

    private boolean isPublicPath(String path) {
        return path.startsWith("/login") || path.startsWith("/register") || path.startsWith("/logout")
                || path.startsWith("/error") || path.startsWith("/pro230/")
                || path.startsWith("/api/check-auth") || path.startsWith("/api/movies")
                || path.startsWith("/api/showtimes") || path.startsWith("/api/rooms")
                || path.startsWith("/api/bookings") || path.startsWith("/home/");
    }

    private String normalizedPath(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        int matrixParameter = path.indexOf(';');
        if (matrixParameter >= 0) {
            path = path.substring(0, matrixParameter);
        }
        return path.toLowerCase();
    }

    private void writeJsonError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"error\":\"" + message + "\"}");
    }

    private void redirectToLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.sendRedirect(request.getContextPath() + "/Login/login.html?error="
                + encode("Vui lòng đăng nhập!"));
    }

    private String encode(String text) {
        return URLEncoder.encode(text, StandardCharsets.UTF_8);
    }

    @Override
    public void destroy() {
    }
}
