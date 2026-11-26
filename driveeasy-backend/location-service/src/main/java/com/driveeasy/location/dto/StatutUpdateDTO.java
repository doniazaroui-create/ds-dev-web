package com.driveeasy.location.dto;

public class StatutUpdateDTO {

    private String statut;
    private Integer kilometrage;

    public StatutUpdateDTO() {
    }

    public StatutUpdateDTO(String statut) {
        this.statut = statut;
    }

    public StatutUpdateDTO(String statut, Integer kilometrage) {
        this.statut = statut;
        this.kilometrage = kilometrage;
    }

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public Integer getKilometrage() {
        return kilometrage;
    }

    public void setKilometrage(Integer kilometrage) {
        this.kilometrage = kilometrage;
    }
}
