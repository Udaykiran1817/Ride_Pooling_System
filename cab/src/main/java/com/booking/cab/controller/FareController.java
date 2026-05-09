package com.booking.cab.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.booking.cab.dto.FareResponseDto;
import com.booking.cab.service.FareService;

@RestController
@RequestMapping("/api/fare")
public class FareController {

    private final FareService fareService;

    public FareController(FareService fareService) {
        this.fareService = fareService;
    }

    // 🔥 Get distance + fare estimate
    @GetMapping("/estimate")
    public ResponseEntity<FareResponseDto> getFareEstimate(
            @RequestParam String origin,
            @RequestParam String destination) {

        double distanceKm = fareService.getDistanceInKm(origin, destination);
        double totalFare = fareService.calculateFare(distanceKm);

        FareResponseDto response = new FareResponseDto(
                origin,
                destination,
                distanceKm,
                totalFare,
                12.0
        );

        return ResponseEntity.ok(response);
    }
}