package com.electropro.backend.service;

import com.electropro.backend.dto.QuoteRequestRequest;
import com.electropro.backend.entity.QuoteRequest;
import com.electropro.backend.entity.QuoteStatus;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.QuoteRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuoteService {

    private final QuoteRequestRepository quoteRequestRepository;

    @Transactional
    public QuoteRequest submit(QuoteRequestRequest req) {
        return quoteRequestRepository.save(QuoteRequest.builder()
                .customerName(req.customerName().trim())
                .companyName(req.companyName())
                .phone(req.phone().trim())
                .email(req.email())
                .projectType(req.projectType())
                .note(req.note())
                .build());
    }

    @Transactional(readOnly = true)
    public List<QuoteRequest> list(QuoteStatus status) {
        return status == null ? quoteRequestRepository.findAllByOrderByCreatedAtDesc()
                : quoteRequestRepository.findByStatusOrderByCreatedAtDesc(status);
    }

    @Transactional
    public QuoteRequest updateStatus(Long id, QuoteStatus status) {
        QuoteRequest quote = quoteRequestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy yêu cầu báo giá"));
        quote.setStatus(status);
        return quote;
    }
}
