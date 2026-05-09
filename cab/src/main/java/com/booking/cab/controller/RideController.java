package com.booking.cab.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.dto.RideRequestDto;
import com.booking.cab.entity.RidePool;
import com.booking.cab.service.RidePoolingService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/rides")
public class RideController {

    private final RidePoolingService ridePoolingService;

    public RideController(RidePoolingService ridePoolingService) {
        this.ridePoolingService = ridePoolingService;
    }

    // 🔥 Book Ride
    @PostMapping("/request")
    public ResponseEntity<RidePool> createRide(
            @Valid @RequestBody RideRequestDto dto) {

        RidePool pool = ridePoolingService.createRideRequest(
                dto.getPassengerId(),
                dto.getSource(),
                dto.getDestination(),
                dto.getDistanceKm()
        );

        return ResponseEntity.ok(pool);
    }

    // Complete Ride
    @PostMapping("/complete/{ridePoolId}")
    public ResponseEntity<String> completeRide(
            @PathVariable Long ridePoolId) {
        ridePoolingService.completeRide(ridePoolId);
        return ResponseEntity.ok("Ride completed successfully");
    }

    // 🔥 Cancel Ride
    @PostMapping("/cancel/{rideRequestId}")
    public ResponseEntity<String> cancelRide(
            @PathVariable Long rideRequestId) {

        ridePoolingService.cancelRide(rideRequestId);
        return ResponseEntity.ok("Ride cancelled successfully");
    }
}