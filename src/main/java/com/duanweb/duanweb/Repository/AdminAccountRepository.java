package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.model.AdminAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdminAccountRepository extends JpaRepository<AdminAccount, Integer> {
    Optional<AdminAccount> findByUsername(String username);

    Optional<AdminAccount> findByEmail(String email);

    boolean existsByUsername(String username);

    List<AdminAccount> findByRole(String role);
    long countByRole(String role);
}
