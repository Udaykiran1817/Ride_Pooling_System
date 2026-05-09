package com.booking.cab.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.entity.RideRequest;
import com.booking.cab.enums.RideStatus;
import com.booking.cab.exception.ResourceNotFoundException;
import com.booking.cab.repository.RideRequestRepository;

@RestController
@RequestMapping("/api/ride-requests")
public class RideRequestController {

    private final RideRequestRepository rideRequestRepository;

    public RideRequestController(
            RideRequestRepository rideRequestRepository) {
        this.rideRequestRepository = rideRequestRepository;
    }

    // 🔥 Get All Ride Requests
    @GetMapping
    public ResponseEntity<List<RideRequest>> getAllRideRequests() {
        return ResponseEntity.ok(rideRequestRepository.findAll());
    }

    // 🔥 Get Ride Request by ID
    @GetMapping("/{id}")
    public ResponseEntity<RideRequest> getRideRequestById(
            @PathVariable Long id) {

        RideRequest request = rideRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Ride request not found with id: " + id));

        return ResponseEntity.ok(request);
    }

    // 🔥 Get Rides by Status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<RideRequest>> getRidesByStatus(
            @PathVariable RideStatus status) {

        return ResponseEntity.ok(
                rideRequestRepository.findByStatus(status));
    }

    // 🔥 Get Ride History by Passenger
    @GetMapping("/passenger/{passengerId}")
    public ResponseEntity<List<RideRequest>> getRidesByPassenger(
            @PathVariable Long passengerId) {

        List<RideRequest> rides = rideRequestRepository
                .findByPassengerIdOrderByIdDesc(passengerId);

        if (rides.isEmpty()) {
            throw new ResourceNotFoundException(
                    "No rides found for passenger id: " + passengerId);
        }

        return ResponseEntity.ok(rides);
    }
}

