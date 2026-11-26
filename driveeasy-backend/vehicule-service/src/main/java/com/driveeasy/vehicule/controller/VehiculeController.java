package com.driveeasy.vehicule.controller;

import com.driveeasy.vehicule.dto.StatutUpdateRequest;
import com.driveeasy.vehicule.dto.VehiculeRequest;
import com.driveeasy.vehicule.exception.ConflictException;
import com.driveeasy.vehicule.exception.InvalidOperationException;
import com.driveeasy.vehicule.exception.ResourceNotFoundException;
import com.driveeasy.vehicule.model.Carburant;
import com.driveeasy.vehicule.model.StatutVehicule;
import com.driveeasy.vehicule.model.Vehicule;
import com.driveeasy.vehicule.repository.VehiculeRepository;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/vehicules")
public class VehiculeController {

    private final VehiculeRepository vehiculeRepository;

    public VehiculeController(VehiculeRepository vehiculeRepository) {
        this.vehiculeRepository = vehiculeRepository;
    }

    @GetMapping
    public ResponseEntity<List<Vehicule>> getAllVehicules(
            @RequestParam(value = "marque", required = false) String marque,
            @RequestParam(value = "carburant", required = false) Carburant carburant,
            @RequestParam(value = "statut", required = false) StatutVehicule statut,
            @RequestParam(value = "prixMax", required = false) BigDecimal prixMax) {
        List<Vehicule> result = vehiculeRepository.findFiltered(marque, carburant, statut, prixMax);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehicule> getVehiculeById(@PathVariable("id") Long id) {
        Vehicule vehicule = vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule avec l'ID " + id + " introuvable"));
        return ResponseEntity.ok(vehicule);
    }

    @PostMapping
    public ResponseEntity<Vehicule> createVehicule(@Valid @RequestBody VehiculeRequest request) {
        if (vehiculeRepository.existsByImmatriculation(request.getImmatriculation())) {
            throw new ConflictException("Un véhicule avec l'immatriculation " + request.getImmatriculation() + " existe déjà");
        }

        Vehicule vehicule = new Vehicule(
                null,
                request.getImmatriculation().trim().toUpperCase(),
                request.getMarque().trim(),
                request.getModele().trim(),
                request.getAnnee(),
                request.getCouleur().trim(),
                request.getCarburant(),
                request.getBoite(),
                request.getNbPlaces(),
                request.getKilometrage(),
                request.getPrixJournalier(),
                request.getStatut() != null ? request.getStatut() : StatutVehicule.DISPONIBLE,
                request.getImageUrl() != null && !request.getImageUrl().isBlank()
                        ? request.getImageUrl().trim()
                        : "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80"
        );

        Vehicule saved = vehiculeRepository.save(vehicule);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicule> updateVehicule(@PathVariable("id") Long id, @Valid @RequestBody VehiculeRequest request) {
        Vehicule existing = vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule avec l'ID " + id + " introuvable"));

        if (!existing.getImmatriculation().equalsIgnoreCase(request.getImmatriculation())) {
            if (vehiculeRepository.existsByImmatriculation(request.getImmatriculation())) {
                throw new ConflictException("L'immatriculation " + request.getImmatriculation() + " est déjà attribuée");
            }
        }

        existing.setImmatriculation(request.getImmatriculation().trim().toUpperCase());
        existing.setMarque(request.getMarque().trim());
        existing.setModele(request.getModele().trim());
        existing.setAnnee(request.getAnnee());
        existing.setCouleur(request.getCouleur().trim());
        existing.setCarburant(request.getCarburant());
        existing.setBoite(request.getBoite());
        existing.setNbPlaces(request.getNbPlaces());
        existing.setKilometrage(request.getKilometrage());
        existing.setPrixJournalier(request.getPrixJournalier());
        if (request.getStatut() != null) {
            existing.setStatut(request.getStatut());
        }
        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            existing.setImageUrl(request.getImageUrl().trim());
        }

        Vehicule updated = vehiculeRepository.save(existing);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicule(@PathVariable("id") Long id) {
        Vehicule vehicule = vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule avec l'ID " + id + " introuvable"));

        if (vehicule.getStatut() == StatutVehicule.LOUE) {
            throw new InvalidOperationException("Suppression impossible : le véhicule " + vehicule.getImmatriculation() + " est actuellement loué");
        }

        vehiculeRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<Vehicule> updateStatut(
            @PathVariable("id") Long id,
            @Valid @RequestBody StatutUpdateRequest request) {
        Vehicule vehicule = vehiculeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule avec l'ID " + id + " introuvable"));

        vehicule.setStatut(request.getStatut());
        if (request.getKilometrage() != null && request.getKilometrage() >= vehicule.getKilometrage()) {
            vehicule.setKilometrage(request.getKilometrage());
        }

        Vehicule updated = vehiculeRepository.save(vehicule);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<Vehicule>> getVehiculesDisponibles(
            @RequestParam(value = "dateDebut", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(value = "dateFin", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
        List<Vehicule> disponibles = vehiculeRepository.findDisponibles();
        return ResponseEntity.ok(disponibles);
    }
}
