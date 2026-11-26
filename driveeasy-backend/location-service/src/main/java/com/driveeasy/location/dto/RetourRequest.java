package com.driveeasy.location.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;

public class RetourRequest {

    @NotNull(message = "Le kilométrage de retour est obligatoire")
    @PositiveOrZero(message = "Le kilométrage doit être positif")
    private Integer kmRetour;

    private LocalDate dateRetourEffectif;

    public RetourRequest() {
    }

    public RetourRequest(Integer kmRetour, LocalDate dateRetourEffectif) {
        this.kmRetour = kmRetour;
        this.dateRetourEffectif = dateRetourEffectif;
    }

    public Integer getKmRetour() {
        return kmRetour;
    }

    public void setKmRetour(Integer kmRetour) {
        this.kmRetour = kmRetour;
    }

    public LocalDate getDateRetourEffectif() {
        return dateRetourEffectif;
    }

    public void setDateRetourEffectif(LocalDate dateRetourEffectif) {
        this.dateRetourEffectif = dateRetourEffectif;
    }
}
