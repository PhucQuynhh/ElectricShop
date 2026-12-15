package com.electropro.backend.service;

import com.electropro.backend.dto.AddressRequest;
import com.electropro.backend.dto.AddressResponse;
import com.electropro.backend.entity.User;
import com.electropro.backend.entity.UserAddress;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.UserAddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

    private final UserAddressRepository addressRepository;

    @Transactional(readOnly = true)
    public List<AddressResponse> list(User user) {
        return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public AddressResponse create(User user, AddressRequest req) {
        boolean makeDefault = Boolean.TRUE.equals(req.isDefault()) || addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId()).isEmpty();
        if (makeDefault) {
            clearDefault(user.getId());
        }
        UserAddress addr = UserAddress.builder()
                .user(user)
                .label(req.label().trim())
                .receiverName(req.receiverName().trim())
                .receiverPhone(req.receiverPhone().trim())
                .fullAddress(req.fullAddress().trim())
                .note(req.note())
                .isDefault(makeDefault)
                .build();
        return toResponse(addressRepository.save(addr));
    }

    @Transactional
    public AddressResponse update(User user, Long id, AddressRequest req) {
        UserAddress addr = findOwned(user, id);
        boolean makeDefault = addr.isDefault() || Boolean.TRUE.equals(req.isDefault());
        if (makeDefault) {
            clearDefault(user.getId());
        }
        addr.setLabel(req.label().trim());
        addr.setReceiverName(req.receiverName().trim());
        addr.setReceiverPhone(req.receiverPhone().trim());
        addr.setFullAddress(req.fullAddress().trim());
        addr.setNote(req.note());
        addr.setDefault(makeDefault);
        return toResponse(addressRepository.save(addr));
    }

    @Transactional
    public void delete(User user, Long id) {
        UserAddress addr = findOwned(user, id);
        boolean wasDefault = addr.isDefault();
        addressRepository.delete(addr);
        if (wasDefault) {
            var remaining = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId());
            if (!remaining.isEmpty()) {
                UserAddress first = remaining.get(0);
                first.setDefault(true);
                addressRepository.save(first);
            }
        }
    }

    @Transactional
    public void setDefault(User user, Long id) {
        UserAddress addr = findOwned(user, id);
        clearDefault(user.getId());
        addr.setDefault(true);
        addressRepository.save(addr);
    }

    private UserAddress findOwned(User user, Long id) {
        UserAddress addr = addressRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy địa chỉ"));
        if (!addr.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Địa chỉ không thuộc tài khoản này");
        }
        return addr;
    }

    private void clearDefault(Long userId) {
        addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(userId).stream()
                .filter(UserAddress::isDefault)
                .forEach(a -> a.setDefault(false));
    }

    private AddressResponse toResponse(UserAddress a) {
        return new AddressResponse(a.getId(), a.getLabel(), a.getReceiverName(), a.getReceiverPhone(),
                a.getFullAddress(), a.getNote(), a.isDefault());
    }
}
