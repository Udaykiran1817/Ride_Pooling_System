package com.booking.cab.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.booking.cab.entity.CabEntity;
import com.booking.cab.entity.PassengerEntity;
import com.booking.cab.entity.RidePool;
import com.booking.cab.entity.RidePoolPassenger;
import com.booking.cab.entity.RideRequest;
import com.booking.cab.enums.CabStatus;
import com.booking.cab.enums.RideStatus;
import com.booking.cab.exception.BusinessException;
import com.booking.cab.exception.ResourceNotFoundException;
import com.booking.cab.repository.CabRepository;
import com.booking.cab.repository.PassengerRepository;
import com.booking.cab.repository.RidePoolPassengerRepository;
import com.booking.cab.repository.RidePoolRepository;
import com.booking.cab.repository.RideRequestRepository;
import com.booking.cab.service.RidePoolingService;

@Service
@Transactional
public class ServiceImplementation implements RidePoolingService {

    private final PassengerRepository passengerRepository;
    private final RideRequestRepository rideRequestRepository;
    private final RidePoolRepository ridePoolRepository;
    private final RidePoolPassengerRepository ridePoolPassengerRepository;
    private final CabRepository cabRepository;

    public void RidePoolingServiceImpl(
            PassengerRepository passengerRepository,
            RideRequestRepository rideRequestRepository,
            RidePoolRepository ridePoolRepository,
            RidePoolPassengerRepository ridePoolPassengerRepository,
            CabRepository cabRepository) {
    }

    public ServiceImplementation(CabRepository cabRepository, PassengerRepository passengerRepository, RidePoolPassengerRepository ridePoolPassengerRepository, RidePoolRepository ridePoolRepository, RideRequestRepository rideRequestRepository) {
        this.cabRepository = cabRepository;
        this.passengerRepository = passengerRepository;
        this.ridePoolPassengerRepository = ridePoolPassengerRepository;
        this.ridePoolRepository = ridePoolRepository;
        this.rideRequestRepository = rideRequestRepository;
    }

    // 🔥 MAIN BOOKING METHOD
    @Override
    public RidePool createRideRequest(Long passengerId,
                                    String source,
                                    String destination,
                                    Double distanceKm) {

        PassengerEntity passenger = passengerRepository.findById(passengerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Passenger not found with id: " + passengerId));

        // 1️⃣ Check if passenger already has an ASSIGNED ride
        boolean hasActiveRide = rideRequestRepository
                .findByPassengerIdOrderByIdDesc(passengerId)
                .stream()
                .anyMatch(r -> r.getStatus() == RideStatus.ASSIGNED);

        if (hasActiveRide) {
            throw new BusinessException(
                    "Passenger already has an active ride. " +
                    "Complete or cancel it before booking a new one.");
        }

        // 2️⃣ Create RideRequest
        RideRequest request = new RideRequest();
        request.setPassenger(passenger);
        request.setSource(source);
        request.setDestination(destination);
        request.setDistanceKm(distanceKm);
        request.setStatus(RideStatus.REQUESTED);
        request = rideRequestRepository.save(request);

        // 3️⃣ Try existing active pools — route + capacity + cab status must all match
        List<RidePool> activePools = ridePoolRepository.findByActiveTrue();

        for (RidePool pool : activePools) {
            if (pool.getCab().getStatus() != CabStatus.IN_POOL) {
                continue;
            }
            if (routeMatches(pool, source, destination)
                    && canFit(pool, passenger)) {
                assignPassengerToPool(pool, request);
                request.setStatus(RideStatus.ASSIGNED);
                rideRequestRepository.save(request);
                return pool;
            }
        }

        // 4️⃣ No matching pool — check cab availability before creating
        List<CabEntity> availableCabs =
                cabRepository.findByStatus(CabStatus.AVAILABLE);

        if (availableCabs.isEmpty()) {
            request.setStatus(RideStatus.CANCELLED);
            rideRequestRepository.save(request);
            throw new BusinessException(
                    "No cabs available. Ride request cancelled automatically.");
        }

        // 5️⃣ Validate passenger luggage against the cab before creating new pool
        CabEntity assignedCab = availableCabs.get(0);
        validateLuggage(passenger, assignedCab);

        return createNewPool(request, assignedCab);
    }

    // 🔥 COMPLETE RIDE
    @Override
    public void completeRide(Long rideRequestId) {

        RideRequest request = rideRequestRepository.findById(rideRequestId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Ride request not found with id: " + rideRequestId));

        if (request.getStatus() != RideStatus.ASSIGNED) {
            throw new BusinessException(
                    "Only ASSIGNED rides can be completed");
        }

        RidePoolPassenger mapping =
                ridePoolPassengerRepository.findByRideRequest(request)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Pool mapping not found for ride: " + rideRequestId));

        RidePool pool = mapping.getRidePool();
        PassengerEntity passenger = request.getPassenger();

        // Reduce pool usage
        pool.setTotalSeatsUsed(pool.getTotalSeatsUsed() - 1);
        pool.setTotalLuggageUsed(
                pool.getTotalLuggageUsed() - passenger.getLuggageCount());

        request.setStatus(RideStatus.COMPLETED);
        rideRequestRepository.save(request);

        // If pool is now empty → deactivate it and free the cab
        if (pool.getTotalSeatsUsed() == 0) {
            pool.setActive(false);
            ridePoolRepository.save(pool);

            CabEntity cab = pool.getCab();
            cab.setStatus(CabStatus.AVAILABLE);
            cabRepository.save(cab);
        } else {
            ridePoolRepository.save(pool);
        }
    }

    // 🔥 CANCEL RIDE
    @Override
    public void cancelRide(Long rideRequestId) {

        RideRequest request = rideRequestRepository.findById(rideRequestId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Ride request not found with id: " + rideRequestId));

        if (request.getStatus() != RideStatus.ASSIGNED) {
            throw new BusinessException(
                    "Only ASSIGNED rides can be cancelled");
        }

        RidePoolPassenger mapping =
                ridePoolPassengerRepository.findByRideRequest(request)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Pool mapping not found for ride: " + rideRequestId));

        RidePool pool = mapping.getRidePool();
        PassengerEntity passenger = request.getPassenger();

        // Reduce pool usage
        pool.setTotalSeatsUsed(pool.getTotalSeatsUsed() - 1);
        pool.setTotalLuggageUsed(
                pool.getTotalLuggageUsed() - passenger.getLuggageCount());

        ridePoolPassengerRepository.delete(mapping);

        request.setStatus(RideStatus.CANCELLED);
        rideRequestRepository.save(request);

        // If pool is now empty → deactivate it and free the cab
        if (pool.getTotalSeatsUsed() == 0) {
            pool.setActive(false);
            ridePoolRepository.save(pool);

            CabEntity cab = pool.getCab();
            cab.setStatus(CabStatus.AVAILABLE);
            cabRepository.save(cab);
        } else {
            ridePoolRepository.save(pool);
        }
    }

    // ✅ VALIDATE LUGGAGE AGAINST CAB MAX — called before new pool creation
    private void validateLuggage(PassengerEntity passenger, CabEntity cab) {
        if (passenger.getLuggageCount() > cab.getMaxLuggage()) {
            throw new BusinessException(
                    "Passenger luggage count (" + passenger.getLuggageCount() +
                    ") exceeds the maximum luggage space available in the cab (" +
                    cab.getMaxLuggage() + "). Please reduce your luggage.");
        }
    }

    // ✅ CHECK ROUTE — case-insensitive
    private boolean routeMatches(RidePool pool,
                                  String source,
                                  String destination) {
        return pool.getSource().equalsIgnoreCase(source)
                && pool.getDestination().equalsIgnoreCase(destination);
    }

    // ✅ CHECK CAPACITY
    private boolean canFit(RidePool pool, PassengerEntity passenger) {
        CabEntity cab = pool.getCab();

        boolean seatAvailable =
                pool.getTotalSeatsUsed() + 1 <= cab.getMaxSeats();

        boolean luggageAvailable =
                pool.getTotalLuggageUsed()
                        + passenger.getLuggageCount()
                        <= cab.getMaxLuggage();

        return seatAvailable && luggageAvailable;
    }

    // ✅ ASSIGN PASSENGER TO POOL
    private void assignPassengerToPool(RidePool pool, RideRequest request) {

        RidePoolPassenger mapping = new RidePoolPassenger();
        mapping.setRidePool(pool);
        mapping.setRideRequest(request);
        ridePoolPassengerRepository.save(mapping);

        pool.setTotalSeatsUsed(pool.getTotalSeatsUsed() + 1);
        pool.setTotalLuggageUsed(
                pool.getTotalLuggageUsed()
                        + request.getPassenger().getLuggageCount());
        ridePoolRepository.save(pool);
    }

    // ✅ CREATE NEW POOL
    private RidePool createNewPool(RideRequest request, CabEntity cab) {

        RidePool pool = new RidePool();
        pool.setCab(cab);
        pool.setSource(request.getSource());
        pool.setDestination(request.getDestination());
        pool.setTotalSeatsUsed(0);
        pool.setTotalLuggageUsed(0);
        pool.setDistanceKm(request.getDistanceKm());
        pool.setActive(true);
        pool = ridePoolRepository.save(pool);

        assignPassengerToPool(pool, request);

        cab.setStatus(CabStatus.IN_POOL);
        cabRepository.save(cab);

        request.setStatus(RideStatus.ASSIGNED);
        rideRequestRepository.save(request);

        return pool;
    }

    public PassengerRepository getPassengerRepository() {
        return passengerRepository;
    }
}