package com.driveeasy.location.dto;

public class TopVehiculeDTO {

    private Long vehiculeId;
    private String immatriculation;
    private String marque;
    private String modele;
    private long nombreLocations;

    public TopVehiculeDTO() {
    }

    public TopVehiculeDTO(Long vehiculeId, String immatriculation, String marque, String modele, long nombreLocations) {
        this.vehiculeId = vehiculeId;
        this.immatriculation = immatriculation;
        this.marque = marque;
        this.modele = modele;
        this.nombreLocations = nombreLocations;
    }

    public Long getVehiculeId() {
        return vehiculeId;
    }

    public void setVehiculeId(Long vehiculeId) {
        this.vehiculeId = vehiculeId;
    }

    public String getImmatriculation() {
        return immatriculation;
    }

    public void setImmatriculation(String immatriculation) {
        this.immatriculation = immatriculation;
    }

    public String getMarque() {
        return marque;
    }

    public void setMarque(String marque) {
        this.marque = marque;
    }

    public String getModele() {
        return modele;
    }

    public void setModele(String modele) {
        this.modele = modele;
    }

    public long getNombreLocations() {
        return nombreLocations;
    }

    public void setNombreLocations(long nombreLocations) {
        this.nombreLocations = nombreLocations;
    }
}
