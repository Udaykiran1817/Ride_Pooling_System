package com.booking.cab.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CabLocationDto {

    private Long cabId;
    private Double latitude;
    private Double longitude;
    private String address;

    public Long getCabId() { return cabId; }
    public void setCabId(Long cabId) { this.cabId = cabId; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}