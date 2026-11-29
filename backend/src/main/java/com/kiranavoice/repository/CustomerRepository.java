package com.kiranavoice.repository;

import com.kiranavoice.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    List<Customer> findByShopId(Long shopId);

    List<Customer> findByShopIdAndActiveTrue(Long shopId);

    Optional<Customer> findByIdAndShopId(
            Long id, Long shopId
    );

    List<Customer> findByShopIdAndNameContainingIgnoreCase(
            Long shopId, String name
    );

    List<Customer> findByShopIdAndPhoneNumber(
            Long shopId, String phoneNumber
    );

    boolean existsByShopIdAndPhoneNumber(
            Long shopId, String phoneNumber
    );

    long countByShopIdAndActiveTrue(Long shopId);
}