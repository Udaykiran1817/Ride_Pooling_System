package com.booking.cab.service;

import com.booking.cab.dto.CabLocationDto;
import com.booking.cab.entity.CabEntity;
import com.booking.cab.entity.CabLocation;
import com.booking.cab.exception.ResourceNotFoundException;
import com.booking.cab.repository.CabLocationRepository;
import com.booking.cab.repository.CabRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CabLocationService {

    private final CabLocationRepository cabLocationRepository;
    private final CabRepository cabRepository;

    public CabLocationService(
            CabLocationRepository cabLocationRepository,
            CabRepository cabRepository) {
        this.cabLocationRepository = cabLocationRepository;
        this.cabRepository = cabRepository;
    }

    // 🔥 Driver updates their location
    public CabLocation updateLocation(CabLocationDto dto) {

        CabEntity cab = cabRepository.findById(dto.getCabId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cab not found with id: " + dto.getCabId()));

        // Update existing or create new
        CabLocation location = cabLocationRepository
                .findByCabId(dto.getCabId())
                .orElse(new CabLocation());

        location.setCab(cab);
        location.setLatitude(dto.getLatitude());
        location.setLongitude(dto.getLongitude());
        location.setAddress(dto.getAddress());
        location.setUpdatedAt(System.currentTimeMillis());

        return cabLocationRepository.save(location);
    }

    //  Passenger fetches driver location
    public CabLocation getLocationByCabId(Long cabId) {
        return cabLocationRepository.findByCabId(cabId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Location not available for cab: " + cabId));
    }
}