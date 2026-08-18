package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Repository.AdminAccountRepository;
import com.duanweb.duanweb.Repository.AuthRepository;
import com.duanweb.duanweb.model.AdminAccount;
import com.duanweb.duanweb.model.User;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    private final AuthRepository authRepository;
    private final AdminAccountRepository adminAccountRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(AuthRepository authRepository, AdminAccountRepository adminAccountRepository) {
        this.authRepository = authRepository;
        this.adminAccountRepository = adminAccountRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public User login(String identifier, String password) {
        User user = findUserByIdentifier(identifier).orElse(null);
        if (user == null || !passwordMatches(password, user.getPassword())) {
            return null;
        }
        if (!isBcryptHash(user.getPassword())) {
            user.setPassword(passwordEncoder.encode(password));
            user = authRepository.save(user);
        }
        return user;
    }

    public AdminAccount loginAdmin(String identifier, String password) {
        AdminAccount admin = findAdminByIdentifier(identifier).orElse(null);
        if (admin == null || !passwordMatches(password, admin.getPassword())) {
            return null;
        }
        if (!isBcryptHash(admin.getPassword())) {
            admin.setPassword(passwordEncoder.encode(password));
            admin = adminAccountRepository.save(admin);
        }
        return admin;
    }

    public boolean checkUserExists(String value) {
        return authRepository.existsByUsernameOrEmail(value, value);
    }

    public boolean checkUsernameExists(String username) {
        return adminAccountRepository.existsByUsername(username);
    }

    public User register(User user) {
        hashUserPassword(user);
        return authRepository.save(user);
    }

    public User addUser(User user) {
        hashUserPassword(user);
        return authRepository.save(user);
    }

    public boolean deleteUser(Integer userId) {
        if (!authRepository.existsById(userId)) {
            return false;
        }
        authRepository.deleteById(userId);
        return true;
    }

    public AdminAccount addAdminAccount(AdminAccount account) {
        if (account.getPassword() == null || account.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        account.setPassword(passwordEncoder.encode(account.getPassword()));
        return adminAccountRepository.save(account);
    }

    public boolean deleteAdminAccount(Integer accountId) {
        if (!adminAccountRepository.existsById(accountId)) {
            return false;
        }
        adminAccountRepository.deleteById(accountId);
        return true;
    }

    public List<User> getAllUsers() {
        return authRepository.findAll();
    }

    public List<AdminAccount> getAllAdmins() {
        return adminAccountRepository.findAll();
    }

    // ==========================
    // UPDATE ADMIN
    // ==========================
    public AdminAccount updateAdminAccount(AdminAccount account) {

        AdminAccount old = adminAccountRepository
                .findById(account.getAccountID())
                .orElse(null);

        if (old == null) {
            return null;
        }

        old.setUsername(account.getUsername());
        old.setFullName(account.getFullName());
        old.setEmail(account.getEmail());
        old.setRole(account.getRole());
        if (account.getPassword() != null && !account.getPassword().isBlank()) {
            old.setPassword(passwordEncoder.encode(account.getPassword()));
        }

        return adminAccountRepository.save(old);
    }
    // ==========================
    // UPDATE USER
    // ==========================
    public User updateUser(User user) {

        User old = authRepository.findById(user.getId()).orElse(null);

        if (old == null) {
            return null;
        }

        old.setUsername(user.getUsername());
        old.setFullName(user.getFullName());
        old.setEmail(user.getEmail());
        old.setRole(user.getRole());
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            old.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        return authRepository.save(old);
    }

    public User getUserById(int id) {
        return authRepository.findById(id).orElse(null);
    }

    public AdminAccount getAdminById(int id) {
        return adminAccountRepository.findById(id).orElse(null);
    }

    public Optional<User> updateOwnUserProfile(Integer id, String fullName, String email, String phone) {
        User user = authRepository.findById(id).orElse(null);
        if (user == null) {
            return Optional.empty();
        }
        if (authRepository.existsByEmailAndIdNot(email, id)) {
            throw new IllegalArgumentException("Email đã được liên kết với tài khoản khác");
        }
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPhone(phone);
        return Optional.of(authRepository.save(user));
    }

    public Optional<AdminAccount> updateOwnAdminProfile(Integer id, String fullName, String email) {
        AdminAccount admin = adminAccountRepository.findById(id).orElse(null);
        if (admin == null) {
            return Optional.empty();
        }
        admin.setFullName(fullName);
        admin.setEmail(email);
        return Optional.of(adminAccountRepository.save(admin));
    }

    public boolean changeUserPassword(Integer id, String currentPassword, String newPassword) {
        User user = authRepository.findById(id).orElse(null);
        if (user == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
            return false;
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        authRepository.save(user);
        return true;
    }

    public boolean changeAdminPassword(Integer id, String currentPassword, String newPassword) {
        AdminAccount admin = adminAccountRepository.findById(id).orElse(null);
        if (admin == null || !passwordEncoder.matches(currentPassword, admin.getPassword())) {
            return false;
        }
        admin.setPassword(passwordEncoder.encode(newPassword));
        adminAccountRepository.save(admin);
        return true;
    }

    // ==========================
    // DASHBOARD
    // ==========================

    public List<User> getCustomers() {
        return authRepository.findByRole("USER");
    }

    public List<AdminAccount> getStaffs() {
        return adminAccountRepository.findByRole("STAFF");
    }

    public List<AdminAccount> getAdmins() {
        return adminAccountRepository.findByRole("ADMIN");
    }

    public Map<String, Long> getDashboardStats() {

        Map<String, Long> stats = new HashMap<>();

        long customerCount = authRepository.countByRole("USER");
        long staffCount = adminAccountRepository.countByRole("STAFF");
        long adminCount = adminAccountRepository.countByRole("ADMIN");

        stats.put("totalAccount", customerCount + staffCount + adminCount);
        stats.put("totalCustomer", customerCount);
        stats.put("totalStaff", staffCount);
        stats.put("totalAdmin", adminCount);

        return stats;
    }

    private void hashUserPassword(User user) {
        if (user.getPassword() == null || user.getPassword().isBlank()) {
            throw new IllegalArgumentException("Password is required");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
    }

    /**
     * An identifier containing '@' is treated as an email; every other value
     * is looked up as a username. This keeps the two database queries distinct.
     */
    private Optional<User> findUserByIdentifier(String identifier) {
        return isEmailIdentifier(identifier)
                ? authRepository.findByEmail(identifier)
                : authRepository.findByUsername(identifier);
    }

    private Optional<AdminAccount> findAdminByIdentifier(String identifier) {
        return isEmailIdentifier(identifier)
                ? adminAccountRepository.findByEmail(identifier)
                : adminAccountRepository.findByUsername(identifier);
    }

    private boolean isEmailIdentifier(String identifier) {
        return identifier != null && identifier.contains("@");
    }

    private boolean passwordMatches(String rawPassword, String storedPassword) {
        if (rawPassword == null || storedPassword == null) {
            return false;
        }
        return isBcryptHash(storedPassword)
                ? passwordEncoder.matches(rawPassword, storedPassword)
                : storedPassword.equals(rawPassword);
    }

    private boolean isBcryptHash(String password) {
        return password != null && password.matches("^\\$2[ayb]\\$\\d{2}\\$.{53}$");
    }
}
