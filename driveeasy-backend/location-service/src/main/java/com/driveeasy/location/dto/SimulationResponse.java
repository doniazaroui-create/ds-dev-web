package com.driveeasy.location.dto;

import java.math.BigDecimal;

public class SimulationResponse {

    private Long clientId;
    private Long vehiculeId;
    private long nbJours;
    private BigDecimal prixJournalier;
    private String categorieClient;
    private BigDecimal tauxRemise;
    private BigDecimal montantBase;
    private BigDecimal montantRemise;
    private BigDecimal montantTotal;

    public SimulationResponse() {
    }

    public SimulationResponse(Long clientId, Long vehiculeId, long nbJours, BigDecimal prixJournalier,
                              String categorieClient, BigDecimal tauxRemise, BigDecimal montantBase,
                              BigDecimal montantRemise, BigDecimal montantTotal) {
        this.clientId = clientId;
        this.vehiculeId = vehiculeId;
        this.nbJours = nbJours;
        this.prixJournalier = prixJournalier;
        this.categorieClient = categorieClient;
        this.tauxRemise = tauxRemise;
        this.montantBase = montantBase;
        this.montantRemise = montantRemise;
        this.montantTotal = montantTotal;
    }

    public Long getClientId() {
        return clientId;
    }

    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }

    public Long getVehiculeId() {
        return vehiculeId;
    }

    public void setVehiculeId(Long vehiculeId) {
        this.vehiculeId = vehiculeId;
    }

    public long getNbJours() {
        return nbJours;
    }

    public void setNbJours(long nbJours) {
        this.nbJours = nbJours;
    }

    public BigDecimal getPrixJournalier() {
        return prixJournalier;
    }

    public void setPrixJournalier(BigDecimal prixJournalier) {
        this.prixJournalier = prixJournalier;
    }

    public String getCategorieClient() {
        return categorieClient;
    }

    public void setCategorieClient(String categorieClient) {
        this.categorieClient = categorieClient;
    }

    public BigDecimal getTauxRemise() {
        return tauxRemise;
    }

    public void setTauxRemise(BigDecimal tauxRemise) {
        this.tauxRemise = tauxRemise;
    }

    public BigDecimal getMontantBase() {
        return montantBase;
    }

    public void setMontantBase(BigDecimal montantBase) {
        this.montantBase = montantBase;
    }

    public BigDecimal getMontantRemise() {
        return montantRemise;
    }

    public void setMontantRemise(BigDecimal montantRemise) {
        this.montantRemise = montantRemise;
    }

    public BigDecimal getMontantTotal() {
        return montantTotal;
    }

    public void setMontantTotal(BigDecimal montantTotal) {
        this.montantTotal = montantTotal;
    }
}
