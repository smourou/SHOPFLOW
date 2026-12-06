package com.shopflow.service;

import com.shopflow.dto.request.AddressRequest;
import com.shopflow.dto.response.AddressResponse;
import com.shopflow.dto.response.PageResponse;
import com.shopflow.dto.response.UserResponse;
import com.shopflow.entity.Address;
import com.shopflow.entity.User;
import com.shopflow.exception.BusinessException;
import com.shopflow.exception.ResourceNotFoundException;
import com.shopflow.mapper.AddressMapper;
import com.shopflow.mapper.UserMapper;
import com.shopflow.repository.AddressRepository;
import com.shopflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final UserMapper userMapper;
    private final AddressMapper addressMapper;

    @Transactional(readOnly = true)
    public UserResponse getProfile(User user) {
        User fresh = userRepository.findByIdWithDetails(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", user.getId()));
        return userMapper.toResponse(fresh);
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getAllUsers(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.from(userRepository.searchUsers(search, pageable).map(userMapper::toResponse));
    }

    @Transactional
    public UserResponse toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        user.setActive(!user.isActive());
        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    public AddressResponse addAddress(User user, AddressRequest request) {
        User managedUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", user.getId()));

        if (request.isPrincipal()) {
            addressRepository.findByUserAndPrincipalTrue(managedUser)
                    .ifPresent(addr -> {
                        addr.setPrincipal(false);
                        addressRepository.save(addr);
                    });
        }

        Address address = Address.builder()
                .user(managedUser)
                .street(request.getStreet())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .country(request.getCountry())
                .principal(request.isPrincipal())
                .build();

        return addressMapper.toResponse(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(User user, Long addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address", addressId));

        if (!address.getUser().getId().equals(user.getId())) {
            throw new BusinessException("Address does not belong to you", HttpStatus.FORBIDDEN);
        }

        addressRepository.delete(address);
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(User user) {
        User managedUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", user.getId()));
        return addressRepository.findByUser(managedUser).stream()
                .map(addressMapper::toResponse)
                .toList();
    }
}
