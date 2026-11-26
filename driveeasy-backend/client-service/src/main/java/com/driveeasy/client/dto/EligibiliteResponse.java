package com.driveeasy.client.dto;

public class EligibiliteResponse {

    private Long clientId;
    private boolean eligible;
    private String raison;
    private int age;
    private boolean permisValide;

    public EligibiliteResponse() {
    }

    public EligibiliteResponse(Long clientId, boolean eligible, String raison, int age, boolean permisValide) {
        this.clientId = clientId;
        this.eligible = eligible;
        this.raison = raison;
        this.age = age;
        this.permisValide = permisValide;
    }

    public Long getClientId() {
        return clientId;
    }

    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }

    public boolean isEligible() {
        return eligible;
    }

    public void setEligible(boolean eligible) {
        this.eligible = eligible;
    }

    public String getRaison() {
        return raison;
    }

    public void setRaison(String raison) {
        this.raison = raison;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public boolean isPermisValide() {
        return permisValide;
    }

    public void setPermisValide(boolean permisValide) {
        this.permisValide = permisValide;
    }
}
