package com.driveeasy.client.controller;

import com.driveeasy.client.dto.CategorieUpdateRequest;
import com.driveeasy.client.dto.ClientRequest;
import com.driveeasy.client.dto.EligibiliteResponse;
import com.driveeasy.client.exception.ConflictException;
import com.driveeasy.client.exception.ResourceNotFoundException;
import com.driveeasy.client.model.CategorieClient;
import com.driveeasy.client.model.Client;
import com.driveeasy.client.repository.ClientRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@RestController
@RequestMapping("/clients")
public class ClientController {

    private final ClientRepository clientRepository;

    public ClientController(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    @GetMapping
    public ResponseEntity<List<Client>> getClients(@RequestParam(value = "search", required = false) String search) {
        List<Client> clients = clientRepository.search(search);
        return ResponseEntity.ok(clients);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Client> getClientById(@PathVariable("id") Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client avec l'ID " + id + " introuvable"));
        return ResponseEntity.ok(client);
    }

    @PostMapping
    public ResponseEntity<Client> createClient(@Valid @RequestBody ClientRequest request) {
        if (clientRepository.existsByCin(request.getCin())) {
            throw new ConflictException("Un client avec le CIN " + request.getCin() + " existe déjà");
        }
        if (clientRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Un client avec l'adresse email " + request.getEmail() + " existe déjà");
        }
        if (clientRepository.existsByNumeroPermis(request.getNumeroPermis())) {
            throw new ConflictException("Un client avec le numéro de permis " + request.getNumeroPermis() + " existe déjà");
        }

        Client client = new Client(
                null,
                request.getCin().trim(),
                request.getNom().trim(),
                request.getPrenom().trim(),
                request.getDateNaissance(),
                request.getEmail().trim().toLowerCase(),
                request.getTelephone().trim(),
                request.getAdresse().trim(),
                request.getNumeroPermis().trim().toUpperCase(),
                request.getDateExpirationPermis(),
                request.getCategorieClient() != null ? request.getCategorieClient() : CategorieClient.STANDARD,
                LocalDate.now()
        );

        Client saved = clientRepository.save(client);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Client> updateClient(@PathVariable("id") Long id, @Valid @RequestBody ClientRequest request) {
        Client existing = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client avec l'ID " + id + " introuvable"));

        if (!existing.getCin().equalsIgnoreCase(request.getCin()) && clientRepository.existsByCin(request.getCin())) {
            throw new ConflictException("Le CIN " + request.getCin() + " est déjà attribué");
        }
        if (!existing.getEmail().equalsIgnoreCase(request.getEmail()) && clientRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("L'adresse email " + request.getEmail() + " est déjà utilisée");
        }
        if (!existing.getNumeroPermis().equalsIgnoreCase(request.getNumeroPermis()) && clientRepository.existsByNumeroPermis(request.getNumeroPermis())) {
            throw new ConflictException("Le numéro de permis " + request.getNumeroPermis() + " est déjà enregistré");
        }

        existing.setCin(request.getCin().trim());
        existing.setNom(request.getNom().trim());
        existing.setPrenom(request.getPrenom().trim());
        existing.setDateNaissance(request.getDateNaissance());
        existing.setEmail(request.getEmail().trim().toLowerCase());
        existing.setTelephone(request.getTelephone().trim());
        existing.setAdresse(request.getAdresse().trim());
        existing.setNumeroPermis(request.getNumeroPermis().trim().toUpperCase());
        existing.setDateExpirationPermis(request.getDateExpirationPermis());
        if (request.getCategorieClient() != null) {
            existing.setCategorieClient(request.getCategorieClient());
        }

        Client updated = clientRepository.save(existing);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClient(@PathVariable("id") Long id) {
        if (!clientRepository.findById(id).isPresent()) {
            throw new ResourceNotFoundException("Client avec l'ID " + id + " introuvable");
        }
        clientRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/eligibilite")
    public ResponseEntity<EligibiliteResponse> checkEligibilite(@PathVariable("id") Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client avec l'ID " + id + " introuvable"));

        LocalDate today = LocalDate.now();
        int age = Period.between(client.getDateNaissance(), today).getYears();
        boolean ageOk = age >= 21;
        boolean permisValide = client.getDateExpirationPermis() != null && !client.getDateExpirationPermis().isBefore(today);

        boolean eligible = ageOk && permisValide;
        StringBuilder raison = new StringBuilder();
        if (eligible) {
            raison.append("Client éligible à la location.");
        } else {
            if (!ageOk) {
                raison.append("Âge insuffisant (").append(age).append(" ans, minimum 21 ans requis). ");
            }
            if (!permisValide) {
                raison.append("Permis de conduire expiré le ").append(client.getDateExpirationPermis()).append(". ");
            }
        }

        EligibiliteResponse response = new EligibiliteResponse(id, eligible, raison.toString().trim(), age, permisValide);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/categorie")
    public ResponseEntity<Client> updateCategorie(
            @PathVariable("id") Long id,
            @Valid @RequestBody CategorieUpdateRequest request) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client avec l'ID " + id + " introuvable"));

        client.setCategorieClient(request.getCategorie());
        Client updated = clientRepository.save(client);
        return ResponseEntity.ok(updated);
    }
}
