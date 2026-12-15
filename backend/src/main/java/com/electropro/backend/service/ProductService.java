package com.electropro.backend.service;

import com.electropro.backend.dto.*;
import com.electropro.backend.entity.Product;
import com.electropro.backend.entity.ProductSpec;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.*;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Root;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ProductService {

    private static final List<String> FILTER_KEYS = List.of("Công suất", "Điện áp", "Dòng định mức");
    private static final Pattern LEADING_NUMBER = Pattern.compile("^\\d{1,9}");

    private final ProductRepository productRepository;
    private final ProductSpecRepository productSpecRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final OrderItemRepository orderItemRepository;

    @Transactional(readOnly = true)
    public PageResponse<ProductCardResponse> search(Long categoryId, Long brandId, String keyword,
                                                    BigDecimal minPrice, BigDecimal maxPrice,
                                                    List<String> specPairs, String sort, int page, int size) {
        Specification<Product> spec = (root, query, cb) -> cb.isTrue(root.get("isActive"));
        if (categoryId != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        }
        if (brandId != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("brand").get("id"), brandId));
        }
        spec = spec.and(matches(keyword));
        if (minPrice != null) {
            spec = spec.and((root, q, cb) -> cb.greaterThanOrEqualTo(effectivePrice(root, cb), minPrice));
        }
        if (maxPrice != null) {
            spec = spec.and((root, q, cb) -> cb.lessThanOrEqualTo(effectivePrice(root, cb), maxPrice));
        }
        Map<String, Set<String>> valuesByKey = new LinkedHashMap<>();
        for (String pair : specPairs) {
            String[] kv = pair.split(":", 2);
            if (kv.length == 2) {
                valuesByKey.computeIfAbsent(kv[0].trim(), k -> new LinkedHashSet<>()).add(kv[1].trim());
            }
        }
        for (var entry : valuesByKey.entrySet()) {
            spec = spec.and(hasSpec(entry.getKey(), entry.getValue()));
        }
        spec = spec.and((root, query, cb) -> {
            if (query.getResultType() == Product.class) {
                var id = cb.desc(root.get("id"));
                switch (sort) {
                    case "price_asc" -> query.orderBy(cb.asc(effectivePrice(root, cb)), id);
                    case "price_desc" -> query.orderBy(cb.desc(effectivePrice(root, cb)), id);
                    default -> query.orderBy(cb.desc(root.get("createdAt")), id);
                }
            }
            return cb.conjunction();
        });
        return PageResponse.of(productRepository.findAll(spec, PageRequest.of(page, Math.min(size, 100))).map(this::toCard));
    }

    private static Expression<BigDecimal> effectivePrice(Root<Product> root, CriteriaBuilder cb) {
        return cb.coalesce(root.<BigDecimal>get("salePrice"), root.<BigDecimal>get("price"));
    }

    private static Specification<Product> matches(String keyword) {
        return (root, q, cb) -> {
            if (keyword == null || keyword.isBlank()) {
                return cb.conjunction();
            }
            String kw = "%" + keyword.trim().toLowerCase() + "%";
            return cb.or(cb.like(cb.lower(root.get("name")), kw), cb.like(cb.lower(root.get("sku")), kw));
        };
    }

    private static Specification<Product> hasSpec(String key, Set<String> values) {
        return (root, query, cb) -> {
            var subquery = query.subquery(Long.class);
            var ps = subquery.from(ProductSpec.class);
            subquery.select(ps.get("id")).where(
                    cb.equal(ps.get("product").get("id"), root.get("id")),
                    cb.equal(ps.get("specKey"), key),
                    ps.get("specValue").in(values));
            return cb.exists(subquery);
        };
    }

    @Transactional(readOnly = true)
    public Map<String, List<String>> specFilters(Long categoryId) {
        Map<String, Set<String>> found = new HashMap<>();
        for (ProductSpec s : productSpecRepository.findForFilters(FILTER_KEYS, categoryId)) {
            found.computeIfAbsent(s.getSpecKey(), k -> new HashSet<>()).add(s.getSpecValue());
        }
        Map<String, List<String>> result = new LinkedHashMap<>();
        for (String key : FILTER_KEYS) {
            if (found.containsKey(key)) {
                result.put(key, found.get(key).stream()
                        .sorted(Comparator.comparingInt(ProductService::leadingNumber).thenComparing(Comparator.naturalOrder()))
                        .toList());
            }
        }
        return result;
    }

    private static int leadingNumber(String value) {
        Matcher m = LEADING_NUMBER.matcher(value);
        return m.find() ? Integer.parseInt(m.group()) : Integer.MAX_VALUE;
    }

    @Transactional(readOnly = true)
    public ProductDetailResponse detailBySlug(String slug) {
        return productRepository.findBySlug(slug).filter(Product::isActive).map(this::toDetail)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy sản phẩm"));
    }

    @Transactional(readOnly = true)
    public List<ProductCardResponse> bestSellers(int limit) {
        Map<Long, Product> result = new LinkedHashMap<>();
        for (Long id : orderItemRepository.findBestSellingProductIds(PageRequest.of(0, limit))) {
            productRepository.findById(id).ifPresent(p -> result.put(id, p));
        }
        Specification<Product> active = (root, q, cb) -> cb.isTrue(root.get("isActive"));
        for (Product p : productRepository.findAll(active, PageRequest.of(0, limit, Sort.by("id")))) {
            if (result.size() < limit) {
                result.putIfAbsent(p.getId(), p);
            }
        }
        return result.values().stream().map(this::toCard).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductAdminResponse> adminList(String keyword, int page, int size) {
        return PageResponse.of(productRepository
                .findAll(matches(keyword), PageRequest.of(page, Math.min(size, 1000), Sort.by(Sort.Direction.DESC, "id")))
                .map(this::toAdmin));
    }

    @Transactional
    public ProductAdminResponse save(Long id, ProductAdminRequest req) {
        Product p = id == null ? new Product() : lock(id);
        String sku = req.sku().trim();
        productRepository.findBySkuIgnoreCase(sku).filter(other -> !other.getId().equals(id)).ifPresent(other -> {
            throw new BadRequestException("Mã SKU đã tồn tại");
        });
        if (req.salePrice() != null && req.salePrice().compareTo(req.price()) >= 0) {
            throw new BadRequestException("Giá khuyến mãi phải nhỏ hơn giá bán");
        }
        if (id == null) {
            String slug = slugify(req.name() + "-" + sku);
            if (productRepository.existsBySlug(slug)) {
                throw new BadRequestException("Sản phẩm trùng tên và mã SKU");
            }
            p.setSlug(slug);
        }
        p.setSku(sku);
        p.setName(req.name().trim());
        p.setCategory(categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy danh mục")));
        p.setBrand(brandRepository.findById(req.brandId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thương hiệu")));
        p.setUnit(req.unit());
        p.setCostPrice(req.costPrice());
        p.setPrice(req.price());
        p.setSalePrice(req.salePrice());
        p.setMinStockThreshold(req.minStockThreshold());
        p.setWarrantyMonths(req.warrantyMonths());
        p.setImageUrl(req.imageUrl());
        p.setShortDescription(req.shortDescription());
        p.setDescription(req.description());
        p.setActive(req.active());
        p.getSpecs().clear();
        req.specs().forEach(s -> p.addSpec(s.key().trim(), s.value().trim()));
        return toAdmin(productRepository.save(p));
    }

    @Transactional
    public void deactivate(Long id) {
        lock(id).setActive(false);
    }

    // Hibernate updates every column, so an unlocked edit could overwrite stock sold meanwhile
    private Product lock(Long id) {
        return productRepository.findByIdForUpdate(id).orElseThrow(() -> new NotFoundException("Không tìm thấy sản phẩm"));
    }

    private static String slugify(String text) {
        String ascii = Normalizer.normalize(text.toLowerCase().replace('đ', 'd'), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return ascii.replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
    }

    private ProductCardResponse toCard(Product p) {
        return new ProductCardResponse(p.getId(), p.getSku(), p.getName(), p.getSlug(),
                p.getCategory().getName(), p.getBrand().getName(), p.getUnit(),
                p.getPrice(), p.getSalePrice(), effectivePrice(p), p.getStockQuantity(),
                p.getWarrantyMonths(), p.getImageUrl(), p.getShortDescription());
    }

    private ProductDetailResponse toDetail(Product p) {
        return new ProductDetailResponse(p.getId(), p.getSku(), p.getName(), p.getSlug(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getBrand().getId(), p.getBrand().getName(),
                p.getUnit(), p.getPrice(), p.getSalePrice(), effectivePrice(p),
                p.getStockQuantity(), p.getWarrantyMonths(), p.getImageUrl(),
                p.getShortDescription(), p.getDescription(),
                p.getSpecs().stream().map(s -> new ProductDetailResponse.SpecResponse(s.getSpecKey(), s.getSpecValue())).toList());
    }

    private ProductAdminResponse toAdmin(Product p) {
        return new ProductAdminResponse(toDetail(p), p.getCostPrice(), p.getMinStockThreshold(), p.isActive());
    }

    private static BigDecimal effectivePrice(Product p) {
        return p.getSalePrice() != null ? p.getSalePrice() : p.getPrice();
    }
}
