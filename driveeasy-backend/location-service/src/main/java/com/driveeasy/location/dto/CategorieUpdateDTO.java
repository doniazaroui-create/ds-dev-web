package com.driveeasy.location.dto;

public class CategorieUpdateDTO {

    private String categorie;

    public CategorieUpdateDTO() {
    }

    public CategorieUpdateDTO(String categorie) {
        this.categorie = categorie;
    }

    public String getCategorie() {
        return categorie;
    }

    public void setCategorie(String categorie) {
        this.categorie = categorie;
    }
}
