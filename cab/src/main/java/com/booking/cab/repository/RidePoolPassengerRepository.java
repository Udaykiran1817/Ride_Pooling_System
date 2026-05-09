package com.booking.cab.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.booking.cab.entity.RidePoolPassenger;
import com.booking.cab.entity.RideRequest;

public interface RidePoolPassengerRepository extends JpaRepository<RidePoolPassenger, Long>{
    Optional<RidePoolPassenger> findByRideRequest(RideRequest rideRequest);    
}