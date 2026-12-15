package com.electropro.backend.service;

import com.electropro.backend.dto.*;
import com.electropro.backend.entity.PasswordResetToken;
import com.electropro.backend.entity.ResetChannel;
import com.electropro.backend.entity.Role;
import com.electropro.backend.entity.User;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.PasswordResetTokenRepository;
import com.electropro.backend.repository.UserRepository;
import com.electropro.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final int MAX_OTP_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SecureRandom random = new SecureRandom();
    private final Map<Long, Integer> failedOtpAttempts = new ConcurrentHashMap<>();

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.email() != null && !req.email().isBlank() && userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("Email đã được sử dụng");
        }
        if (req.phone() != null && !req.phone().isBlank() && userRepository.existsByPhone(req.phone())) {
            throw new BadRequestException("Số điện thoại đã được sử dụng");
        }
        User user = User.builder()
                .fullName(req.fullName().trim())
                .email(req.email() != null && !req.email().isBlank() ? req.email().trim() : null)
                .phone(req.phone() != null && !req.phone().isBlank() ? req.phone().trim() : null)
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(Role.CUSTOMER)
                .build();
        userRepository.save(user);
        return toAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String id = req.identifier().trim();
        User user = userRepository.findByEmailIgnoreCase(id).or(() -> userRepository.findByPhone(id))
                .orElseThrow(() -> new BadRequestException("Email/Số điện thoại hoặc mật khẩu không đúng"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadRequestException("Email/Số điện thoại hoặc mật khẩu không đúng");
        }
        return toAuthResponse(user);
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest req) {
        if (!passwordEncoder.matches(req.oldPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Mật khẩu cũ không đúng");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        String id = req.identifier().trim();
        User user = userRepository.findByEmailIgnoreCase(id).or(() -> userRepository.findByPhone(id))
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tài khoản với email/SĐT này"));
        ResetChannel channel = user.getEmail() != null && id.equalsIgnoreCase(user.getEmail())
                ? ResetChannel.EMAIL : ResetChannel.PHONE;
        String otp = String.format("%06d", random.nextInt(1_000_000));
        tokenRepository.invalidateAll(user.getId());
        failedOtpAttempts.remove(user.getId());
        tokenRepository.save(PasswordResetToken.builder()
                .user(user)
                .tokenOrOtp(otp)
                .channel(channel)
                .expiredAt(LocalDateTime.now().plusMinutes(15))
                .isUsed(false)
                .build());
        log.info("[DEV ONLY] OTP reset mật khẩu cho {} ({}): {}", id, channel, otp);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        String id = req.identifier().trim();
        User user = userRepository.findByEmailIgnoreCase(id).or(() -> userRepository.findByPhone(id))
                .orElseThrow(() -> new NotFoundException("Không tìm thấy tài khoản"));
        if (failedOtpAttempts.getOrDefault(user.getId(), 0) >= MAX_OTP_ATTEMPTS) {
            throw new BadRequestException("Nhập sai OTP quá nhiều lần, vui lòng yêu cầu mã mới");
        }
        PasswordResetToken token = tokenRepository.findLatestUnused(user.getId(), req.otp())
                .orElseThrow(() -> {
                    failedOtpAttempts.merge(user.getId(), 1, Integer::sum);
                    return new BadRequestException("Mã OTP không hợp lệ");
                });
        if (token.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Mã OTP đã hết hạn");
        }
        token.setUsed(true);
        tokenRepository.save(token);
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public UserResponse updateProfile(User current, ProfileRequest req) {
        User user = userRepository.findById(current.getId()).orElseThrow();
        String email = blankToNull(req.email());
        String phone = blankToNull(req.phone());
        if (email == null && phone == null) {
            throw new BadRequestException("Phải có ít nhất email hoặc số điện thoại");
        }
        if (email != null && !email.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Email đã được sử dụng");
        }
        if (phone != null && !phone.equals(user.getPhone()) && userRepository.existsByPhone(phone)) {
            throw new BadRequestException("Số điện thoại đã được sử dụng");
        }
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        return new UserResponse(user.getId(), user.getFullName(), email, phone, user.getRole().name());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private AuthResponse toAuthResponse(User user) {
        String identifier = user.getEmail() != null ? user.getEmail() : user.getPhone();
        String token = jwtService.generateToken(user.getId(), identifier, user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                user.getRole().name());
    }
}
