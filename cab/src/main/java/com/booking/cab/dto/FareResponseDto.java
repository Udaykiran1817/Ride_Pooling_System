package com.booking.cab.dto;

public class FareResponseDto {

    private String origin;
    private String destination;
    private double distanceKm;
    private double totalFare;
    private double farePerKm;

    public FareResponseDto(String origin, String destination,
                           double distanceKm, double totalFare,
                           double farePerKm) {
        this.origin = origin;
        this.destination = destination;
        this.distanceKm = distanceKm;
        this.totalFare = totalFare;
        this.farePerKm = farePerKm;
    }

    public String getOrigin() { return origin; }
    public String getDestination() { return destination; }
    public double getDistanceKm() { return distanceKm; }
    public double getTotalFare() { return totalFare; }
    public double getFarePerKm() { return farePerKm; }
}