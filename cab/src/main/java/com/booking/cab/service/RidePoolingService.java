package com.booking.cab.service;

import com.booking.cab.entity.RidePool;

public interface RidePoolingService {
    RidePool createRideRequest(Long passengerId, String source, String destination, Double distanceKm);


    void cancelRide(Long rideRequestId);

    void completeRide(Long ridePoolId);
}
