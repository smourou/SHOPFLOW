package com.shopflow.mapper;

import com.shopflow.dto.response.AddressResponse;
import com.shopflow.entity.Address;
import org.springframework.stereotype.Component;

@Component
public class AddressMapper {

    public AddressResponse toResponse(Address address) {
        AddressResponse r = new AddressResponse();
        r.setId(address.getId());
        r.setStreet(address.getStreet());
        r.setCity(address.getCity());
        r.setPostalCode(address.getPostalCode());
        r.setCountry(address.getCountry());
        r.setPrincipal(address.isPrincipal());
        return r;
    }
}
