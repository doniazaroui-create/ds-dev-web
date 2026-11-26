package com.driveeasy.location.client;

import com.driveeasy.location.dto.StatutUpdateDTO;
import com.driveeasy.location.dto.VehiculeDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "vehicule-service")
public interface VehiculeServiceClient {

    @GetMapping("/vehicules/{id}")
    VehiculeDTO getVehiculeById(@PathVariable("id") Long id);

    @PatchMapping("/vehicules/{id}/statut")
    VehiculeDTO updateStatut(@PathVariable("id") Long id, @RequestBody StatutUpdateDTO request);
}
