package com.electropro.backend.repository;

import com.electropro.backend.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    @Query("SELECT t FROM PasswordResetToken t WHERE t.user.id = :userId AND t.tokenOrOtp = :tokenOrOtp AND t.isUsed = false ORDER BY t.expiredAt DESC LIMIT 1")
    Optional<PasswordResetToken> findLatestUnused(@Param("userId") Long userId, @Param("tokenOrOtp") String tokenOrOtp);

    @Modifying
    @Query("UPDATE PasswordResetToken t SET t.isUsed = true WHERE t.user.id = :userId AND t.isUsed = false")
    void invalidateAll(@Param("userId") Long userId);
}
