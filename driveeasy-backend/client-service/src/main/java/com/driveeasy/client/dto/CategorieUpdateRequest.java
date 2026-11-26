package com.driveeasy.client.dto;

import com.driveeasy.client.model.CategorieClient;
import jakarta.validation.constraints.NotNull;

public class CategorieUpdateRequest {

    @NotNull(message = "La catégorie est obligatoire")
    private CategorieClient categorie;

    public CategorieUpdateRequest() {
    }

    public CategorieUpdateRequest(CategorieClient categorie) {
        this.categorie = categorie;
    }

    public CategorieClient getCategorie() {
        return categorie;
    }

    public void setCategorie(CategorieClient categorie) {
        this.categorie = categorie;
    }
}
