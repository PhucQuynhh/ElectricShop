package com.electropro.backend.repository;

import com.electropro.backend.entity.QuoteRequest;
import com.electropro.backend.entity.QuoteStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuoteRequestRepository extends JpaRepository<QuoteRequest, Long> {
    List<QuoteRequest> findAllByOrderByCreatedAtDesc();

    List<QuoteRequest> findByStatusOrderByCreatedAtDesc(QuoteStatus status);

    long countByStatus(QuoteStatus status);
}
