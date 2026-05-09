package com.booking.cab.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.booking.cab.entity.PassengerEntity;
import com.booking.cab.entity.RideRequest;
import com.booking.cab.enums.RideStatus;

public interface RideRequestRepository extends JpaRepository<RideRequest, Long> {

    List<RideRequest> findByStatus(RideStatus status);

    List<RideRequest> findByPassenger(PassengerEntity passenger);

    List<RideRequest> findByPassengerIdOrderByIdDesc(Long passengerId);
}