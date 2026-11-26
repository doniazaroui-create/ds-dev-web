package com.driveeasy.location.client;

import com.driveeasy.location.dto.CategorieUpdateDTO;
import com.driveeasy.location.dto.ClientDTO;
import com.driveeasy.location.dto.EligibiliteDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "client-service")
public interface ClientServiceClient {

    @GetMapping("/clients/{id}")
    ClientDTO getClientById(@PathVariable("id") Long id);

    @GetMapping("/clients/{id}/eligibilite")
    EligibiliteDTO checkEligibilite(@PathVariable("id") Long id);

    @PatchMapping("/clients/{id}/categorie")
    ClientDTO updateCategorie(@PathVariable("id") Long id, @RequestBody CategorieUpdateDTO request);
}
