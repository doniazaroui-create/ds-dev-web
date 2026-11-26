package com.driveeasy.location.dto;

import com.driveeasy.location.model.Location;

public class LocationEnrichieDTO {

    private Location location;
    private ClientDTO client;
    private VehiculeDTO vehicule;

    public LocationEnrichieDTO() {
    }

    public LocationEnrichieDTO(Location location, ClientDTO client, VehiculeDTO vehicule) {
        this.location = location;
        this.client = client;
        this.vehicule = vehicule;
    }

    public Location getLocation() {
        return location;
    }

    public void setLocation(Location location) {
        this.location = location;
    }

    public ClientDTO getClient() {
        return client;
    }

    public void setClient(ClientDTO client) {
        this.client = client;
    }

    public VehiculeDTO getVehicule() {
        return vehicule;
    }

    public void setVehicule(VehiculeDTO vehicule) {
        this.vehicule = vehicule;
    }
}
