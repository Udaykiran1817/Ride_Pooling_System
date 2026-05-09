package com.booking.cab.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.entity.PassengerEntity;
import com.booking.cab.repository.PassengerRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/passengers")
public class PassengerController {

    private final PassengerRepository passengerRepository;

    public PassengerController(PassengerRepository passengerRepository) {
        this.passengerRepository = passengerRepository;
    }

    // 🔥 Create Passenger
    @PostMapping
    public ResponseEntity<PassengerEntity> createPassenger(
            @Valid @RequestBody PassengerEntity passenger) {

        PassengerEntity saved = passengerRepository.save(passenger);
        return ResponseEntity.ok(saved);
    }

    // 🔥 Get All Passengers
    @GetMapping
    public ResponseEntity<List<PassengerEntity>> getAllPassengers() {
        return ResponseEntity.ok(passengerRepository.findAll());
    }

    // 🔥 Get Passenger by ID
    @GetMapping("/{id}")
    public ResponseEntity<PassengerEntity> getPassengerById(
            @PathVariable Long id) {

        PassengerEntity passenger = passengerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Passenger not found"));

        return ResponseEntity.ok(passenger);
    }
}
