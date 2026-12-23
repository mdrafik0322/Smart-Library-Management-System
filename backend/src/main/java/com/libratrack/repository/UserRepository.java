package com.libratrack.repository;

import com.libratrack.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRole(User.Role role);

    @Query("SELECT u FROM User u WHERE CAST(u.userId AS string) = :q OR LOWER(u.email) LIKE LOWER(CONCAT('%',:q,'%'))")
    Optional<User> findByIdOrEmail(String q);
}
