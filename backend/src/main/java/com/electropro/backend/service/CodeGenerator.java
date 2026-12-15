package com.electropro.backend.service;

import com.electropro.backend.repository.InventoryReceiptRepository;
import com.electropro.backend.repository.InvoiceRepository;
import com.electropro.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

@Component
@RequiredArgsConstructor
public class CodeGenerator {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final InventoryReceiptRepository receiptRepository;

    private final Map<String, Integer> lastSequence = new HashMap<>();

    public String nextOrderCode() {
        return next("EP", orderRepository::findCodes);
    }

    public String nextInvoiceNumber() {
        return next("HD", invoiceRepository::findCodes);
    }

    public String nextReceiptCode(String prefix) {
        return next(prefix, receiptRepository::findCodes);
    }

    private synchronized String next(String type, Function<String, List<String>> existingCodes) {
        String prefix = type + "-" + LocalDate.now().format(FMT) + "-";
        Integer last = lastSequence.get(prefix);
        if (last == null) {
            last = existingCodes.apply(prefix).stream()
                    .mapToInt(code -> Integer.parseInt(code.substring(prefix.length())))
                    .max().orElse(0);
        }
        lastSequence.put(prefix, last + 1);
        return prefix + String.format("%03d", last + 1);
    }
}
