package com.booking.cab.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "ride_pool_passenger")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RidePoolPassenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "ride_pool_id", nullable = false)
    @JsonIgnoreProperties({"passengers", "cab"})
    private RidePool ridePool;

    @ManyToOne
    @JoinColumn(name = "ride_request_id", nullable = false)
    @JsonIgnoreProperties({"passenger"})
    private RideRequest rideRequest;
}