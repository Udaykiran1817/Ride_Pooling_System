package com.booking.cab.repository;

import com.booking.cab.entity.CabEntity;
import com.booking.cab.enums.CabStatus;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CabRepository extends JpaRepository<CabEntity, Long> {
    List<CabEntity> findByStatus(CabStatus status);
}