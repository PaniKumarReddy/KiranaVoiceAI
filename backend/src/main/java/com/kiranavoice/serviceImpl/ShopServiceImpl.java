package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.ShopRequest;
import com.kiranavoice.dto.response.ShopResponse;

import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.User;

import com.kiranavoice.exception.DuplicateResourceException;
import com.kiranavoice.exception.ResourceNotFoundException;

import com.kiranavoice.repository.ShopRepository;
import com.kiranavoice.repository.UserRepository;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.ShopService;

import com.kiranavoice.util.EntityMapper;
import com.kiranavoice.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ShopServiceImpl implements ShopService {

    private final ShopRepository shopRepository;

    private final UserRepository userRepository;

    private final SecurityUtils securityUtils;

    // CREATE NEW SHOP

    @Override
    public ShopResponse createShop(ShopRequest request) {

        Long ownerId =
                securityUtils.getCurrentUserId();

        String shopName =
                ValidationUtils.requiredText(
                        request.getShopName(),
                        "Shop name"
                );

        if (shopRepository
                .existsByOwnerIdAndShopNameIgnoreCase(
                        ownerId,
                        shopName
                )) {

            throw new DuplicateResourceException(
                    "A shop with this name already exists"
            );
        }

        User owner = userRepository
                .findById(ownerId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Shop owner not found"
                        )
                );

        Shop shop = new Shop();

        shop.setOwner(owner);
        shop.setActive(true);

        applyShopDetails(shop, request);

        return EntityMapper.toShopResponse(
                shopRepository.save(shop)
        );
    }

    // GET ALL SHOPS

    @Override
    @Transactional(readOnly = true)
    public List<ShopResponse> getMyShops() {

        return shopRepository
                .findByOwnerId(
                        securityUtils.getCurrentUserId()
                )
                .stream()
                .map(EntityMapper::toShopResponse)
                .toList();
    }

    // GET SHOP BY ID

    @Override
    @Transactional(readOnly = true)
    public ShopResponse getShopById(Long shopId) {

        return EntityMapper.toShopResponse(
                securityUtils.getAuthorizedShop(shopId)
        );
    }

    // GET DEFAULT SHOP

    @Override
    @Transactional(readOnly = true)
    public ShopResponse getDefaultShop() {

        return EntityMapper.toShopResponse(
                securityUtils.getDefaultShop()
        );
    }

    // UPDATE SHOP

    @Override
    public ShopResponse updateShop(
            Long shopId,
            ShopRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        String shopName =
                ValidationUtils.requiredText(
                        request.getShopName(),
                        "Shop name"
                );

        if (!shop.getShopName()
                .equalsIgnoreCase(shopName)
                && shopRepository
                .existsByOwnerIdAndShopNameIgnoreCase(
                        securityUtils.getCurrentUserId(),
                        shopName
                )) {

            throw new DuplicateResourceException(
                    "A shop with this name already exists"
            );
        }

        applyShopDetails(shop, request);

        return EntityMapper.toShopResponse(
                shopRepository.save(shop)
        );
    }

    // DEACTIVATE SHOP

    @Override
    public void deactivateShop(Long shopId) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        shop.setActive(false);

        shopRepository.save(shop);
    }

    // APPLY SHOP DETAILS

    private void applyShopDetails(
            Shop shop,
            ShopRequest request
    ) {

        shop.setShopName(
                ValidationUtils.requiredText(
                        request.getShopName(),
                        "Shop name"
                )
        );

        shop.setPhoneNumber(
                ValidationUtils.optionalText(
                        request.getPhoneNumber()
                )
        );

        shop.setAddress(
                ValidationUtils.optionalText(
                        request.getAddress()
                )
        );

        shop.setCity(
                ValidationUtils.optionalText(
                        request.getCity()
                )
        );

        shop.setState(
                ValidationUtils.optionalText(
                        request.getState()
                )
        );

        shop.setPincode(
                ValidationUtils.optionalText(
                        request.getPincode()
                )
        );

        shop.setGstNumber(
                ValidationUtils.optionalText(
                        request.getGstNumber()
                )
        );
    }
}