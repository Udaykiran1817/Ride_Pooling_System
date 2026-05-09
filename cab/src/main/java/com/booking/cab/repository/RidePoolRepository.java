package com.booking.cab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.booking.cab.entity.RidePool;

public interface RidePoolRepository extends JpaRepository<RidePool, Long> {
    List<RidePool> findByActiveTrue();
}