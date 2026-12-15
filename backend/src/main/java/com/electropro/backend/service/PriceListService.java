package com.electropro.backend.service;

import com.electropro.backend.entity.Product;
import com.electropro.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PriceListService {

    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public byte[] exportCsv() {
        List<Product> products = productRepository.findAll().stream()
                .filter(Product::isActive)
                .sorted((a, b) -> a.getSku().compareToIgnoreCase(b.getSku()))
                .toList();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PrintWriter pw = new PrintWriter(new OutputStreamWriter(out, StandardCharsets.UTF_8));
        pw.print('\uFEFF');
        pw.println("Mã SKU,Tên sản phẩm,Danh mục,Thương hiệu,Đơn vị tính,Giá bán (VNĐ),Giá khuyến mãi (VNĐ),Bảo hành (tháng),Tồn kho");
        for (Product p : products) {
            pw.println(String.join(",",
                    csv(p.getSku()),
                    csv(p.getName()),
                    csv(p.getCategory().getName()),
                    csv(p.getBrand().getName()),
                    csv(p.getUnit()),
                    price(p.getPrice()),
                    price(p.getSalePrice()),
                    String.valueOf(p.getWarrantyMonths()),
                    String.valueOf(p.getStockQuantity())));
        }
        pw.flush();
        return out.toByteArray();
    }

    private String csv(String value) {
        if (value == null) return "";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private String price(BigDecimal value) {
        return value != null ? value.toPlainString() : "";
    }
}
