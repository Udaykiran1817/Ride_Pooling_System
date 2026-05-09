package com.booking.cab.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.booking.cab.entity.CabLocation;

public interface CabLocationRepository
        extends JpaRepository<CabLocation, Long> {

    Optional<CabLocation> findByCabId(Long cabId);
}