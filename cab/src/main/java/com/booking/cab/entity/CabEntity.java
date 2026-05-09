package com.booking.cab.entity;

import com.booking.cab.enums.CabStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "cab")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CabEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Cab number is required")
    @Column(name = "cab_number", nullable = false, unique = true)
    private String cabNumber;

    @NotNull(message = "Max seats is required")
    @Min(value = 1, message = "Cab must have at least 1 seat")
    @Column(name = "max_seats", nullable = false)
    private Integer maxSeats;

    @NotNull(message = "Max luggage is required")
    @Min(value = 0, message = "Max luggage cannot be negative")
    @Column(name = "max_luggage", nullable = false)
    private Integer maxLuggage;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private CabStatus status;
}