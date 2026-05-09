package com.booking.cab.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.entity.CabEntity;
import com.booking.cab.enums.CabStatus;
import com.booking.cab.repository.CabRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cabs")
public class CabController {

    private final CabRepository cabRepository;

    public CabController(CabRepository cabRepository) {
        this.cabRepository = cabRepository;
    }

    // 🔥 Create Cab
    @PostMapping
    public ResponseEntity<CabEntity> createCab(
            @Valid @RequestBody CabEntity cab) {

        cab.setStatus(CabStatus.AVAILABLE);
        CabEntity savedCab = cabRepository.save(cab);
        return ResponseEntity.ok(savedCab);
    }

    // 🔥 Get All Cabs
    @GetMapping
    public ResponseEntity<List<CabEntity>> getAllCabs() {
        return ResponseEntity.ok(cabRepository.findAll());
    }

    // 🔥 Get Available Cabs
    @GetMapping("/available")
    public ResponseEntity<List<CabEntity>> getAvailableCabs() {
        return ResponseEntity.ok(
                cabRepository.findByStatus(CabStatus.AVAILABLE)
        );
    }
}

