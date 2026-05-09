package com.booking.cab.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.booking.cab.exception.BusinessException;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class FareService {

    @Value("${openroute.api.key}")
    private String apiKey;

    @Value("${fare.rate.per.km}")
    private double fareRatePerKm;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Convert city name to coordinates using Nominatim
    private double[] geocodeCity(String cityName) {
        try {
            String url = "https://nominatim.openstreetmap.org/search"
                    + "?q=" + cityName.replace(" ", "+") + ",India"
                    + "&format=json"
                    + "&limit=1";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "RidePoolApp/1.0");

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            if (root.isEmpty()) {
                throw new BusinessException(
                    "City not found: " + cityName +
                    ". Please check the city name.");
            }

            double lat = root.get(0).get("lat").asDouble();
            double lon = root.get(0).get("lon").asDouble();

            return new double[]{lon, lat}; // ORS uses [longitude, latitude]

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(
                "Could not find location: " + cityName);
        }
    }

    // Get real road distance using OpenRouteService
    public double getDistanceInKm(String origin, String destination) {
        try {
            double[] originCoords = geocodeCity(origin);
            double[] destCoords = geocodeCity(destination);

            String url = "https://api.openrouteservice.org/v2/directions/driving-car"
                    + "?api_key=" + apiKey
                    + "&start=" + originCoords[0] + "," + originCoords[1]
                    + "&end=" + destCoords[0] + "," + destCoords[1];

            HttpHeaders headers = new HttpHeaders();
            headers.set("Accept",
                "application/json, application/geo+json, " +
                "application/gpx+xml, img/png; charset=utf-8");

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url, HttpMethod.GET, entity, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            // Distance comes in meters from ORS
            double distanceMeters = root
                    .path("features")
                    .get(0)
                    .path("properties")
                    .path("segments")
                    .get(0)
                    .path("distance")
                    .asDouble();

            double distanceKm = distanceMeters / 1000.0;
            return Math.round(distanceKm * 100.0) / 100.0;

        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            throw new BusinessException(
                "Could not calculate distance between " +
                origin + " and " + destination +
                ". Please check city names.");
        }
    }

    // Calculate fare based on distance
    public double calculateFare(double distanceKm) {
        double fare = distanceKm * fareRatePerKm;
        return Math.round(fare * 100.0) / 100.0;
    }

    // Calculate split fare among pooled passengers
    public double calculateSplitFare(double distanceKm, int passengerCount) {
        double totalFare = calculateFare(distanceKm);
        double splitFare = totalFare / passengerCount;
        return Math.round(splitFare * 100.0) / 100.0;
    }
}