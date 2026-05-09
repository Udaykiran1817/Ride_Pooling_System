package com.booking.cab.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.entity.RidePool;
import com.booking.cab.repository.RidePoolRepository;

@RestController
@RequestMapping("/api/pools")
public class RidePoolController {

    private final RidePoolRepository ridePoolRepository;

    public RidePoolController(RidePoolRepository ridePoolRepository) {
        this.ridePoolRepository = ridePoolRepository;
    }

    // 🔥 Get Active Pools
    @GetMapping("/active")
    public ResponseEntity<List<RidePool>> getActivePools() {
        return ResponseEntity.ok(
                ridePoolRepository.findByActiveTrue()
        );
    }

    // 🔥 Get All Pools
    @GetMapping
    public ResponseEntity<List<RidePool>> getAllPools() {
        return ResponseEntity.ok(ridePoolRepository.findAll());
    }
}