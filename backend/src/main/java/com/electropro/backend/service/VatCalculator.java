package com.electropro.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

final class VatCalculator {

    private VatCalculator() {
    }

    static BigDecimal vatAmount(BigDecimal subtotal, int rate) {
        return subtotal.multiply(BigDecimal.valueOf(rate)).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
    }
}
