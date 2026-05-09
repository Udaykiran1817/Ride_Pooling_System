package com.booking.cab.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.dto.CabLocationDto;
import com.booking.cab.entity.CabLocation;
import com.booking.cab.service.CabLocationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/cab-location")
public class CabLocationController {

    private final CabLocationService cabLocationService;

    public CabLocationController(CabLocationService cabLocationService) {
        this.cabLocationService = cabLocationService;
    }

    // 🔥 Driver updates location
    @PostMapping("/update")
    public ResponseEntity<CabLocation> updateLocation(
            @Valid @RequestBody CabLocationDto dto) {
        return ResponseEntity.ok(
                cabLocationService.updateLocation(dto)
        );
    }

    // 🔥 Passenger fetches driver location
    @GetMapping("/{cabId}")
    public ResponseEntity<CabLocation> getLocation(
            @PathVariable Long cabId) {
        return ResponseEntity.ok(
                cabLocationService.getLocationByCabId(cabId)
        );
    }
}