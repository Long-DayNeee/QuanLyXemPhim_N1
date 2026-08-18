package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuthRepository extends JpaRepository<User, Integer> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    boolean existsByUsernameOrEmail(String username, String email);

    boolean existsByEmailAndIdNot(String email, Integer id);

    List<User> findByRole(String role);

    long countByRole(String role);

}
