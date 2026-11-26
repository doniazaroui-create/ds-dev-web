package com.driveeasy.location.controller;

import com.driveeasy.location.client.ClientServiceClient;
import com.driveeasy.location.client.VehiculeServiceClient;
import com.driveeasy.location.dto.*;
import com.driveeasy.location.exception.InvalidOperationException;
import com.driveeasy.location.exception.ResourceNotFoundException;
import com.driveeasy.location.model.Location;
import com.driveeasy.location.model.StatutLocation;
import com.driveeasy.location.repository.LocationRepository;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/locations")
public class LocationController {

    private static final Logger log = LoggerFactory.getLogger(LocationController.class);

    private final LocationRepository locationRepository;
    private final ClientServiceClient clientServiceClient;
    private final VehiculeServiceClient vehiculeServiceClient;

    @Value("${driveeasy.location.remise-fidele:0.05}")
    private double remiseFidele;

    @Value("${driveeasy.location.remise-vip:0.10}")
    private double remiseVip;

    @Value("${driveeasy.location.multiplicateur-penalite-retard:1.5}")
    private double multiplicateurPenaliteRetard;

    public LocationController(LocationRepository locationRepository,
                              ClientServiceClient clientServiceClient,
                              VehiculeServiceClient vehiculeServiceClient) {
        this.locationRepository = locationRepository;
        this.clientServiceClient = clientServiceClient;
        this.vehiculeServiceClient = vehiculeServiceClient;
    }

    @GetMapping
    public ResponseEntity<List<Location>> getLocations(
            @RequestParam(value = "statut", required = false) StatutLocation statut,
            @RequestParam(value = "clientId", required = false) Long clientId,
            @RequestParam(value = "vehiculeId", required = false) Long vehiculeId,
            @RequestParam(value = "dateDebut", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDebut,
            @RequestParam(value = "dateFin", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFin) {
        List<Location> list = locationRepository.findFiltered(statut, clientId, vehiculeId, dateDebut, dateFin);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<LocationEnrichieDTO> getLocationById(@PathVariable("id") Long id) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location avec l'ID " + id + " introuvable"));

        ClientDTO client = null;
        VehiculeDTO vehicule = null;

        try {
            client = clientServiceClient.getClientById(location.getClientId());
        } catch (Exception e) {
            log.warn("Impossible de récupérer les détails du client ID {}: {}", location.getClientId(), e.getMessage());
        }

        try {
            vehicule = vehiculeServiceClient.getVehiculeById(location.getVehiculeId());
        } catch (Exception e) {
            log.warn("Impossible de récupérer les détails du véhicule ID {}: {}", location.getVehiculeId(), e.getMessage());
        }

        return ResponseEntity.ok(new LocationEnrichieDTO(location, client, vehicule));
    }

    @PostMapping("/simulation")
    public ResponseEntity<SimulationResponse> simulerPrix(@Valid @RequestBody SimulationRequest request) {
        if (request.getDateFinPrevue().isBefore(request.getDateDebut())) {
            throw new InvalidOperationException("La date de fin ne peut pas précéder la date de début");
        }

        ClientDTO client = clientServiceClient.getClientById(request.getClientId());
        VehiculeDTO vehicule = vehiculeServiceClient.getVehiculeById(request.getVehiculeId());

        long nbJours = ChronoUnit.DAYS.between(request.getDateDebut(), request.getDateFinPrevue());
        if (nbJours <= 0) nbJours = 1;

        BigDecimal prixJournalier = vehicule.getPrixJournalier();
        BigDecimal montantBase = prixJournalier.multiply(BigDecimal.valueOf(nbJours));

        String cat = client.getCategorieClient() != null ? client.getCategorieClient().toUpperCase() : "STANDARD";
        double taux = 0.0;
        if ("VIP".equals(cat)) {
            taux = remiseVip;
        } else if ("FIDELE".equals(cat)) {
            taux = remiseFidele;
        }

        BigDecimal tauxRemise = BigDecimal.valueOf(taux);
        BigDecimal montantRemise = montantBase.multiply(tauxRemise).setScale(2, RoundingMode.HALF_UP);
        BigDecimal montantTotal = montantBase.subtract(montantRemise).setScale(2, RoundingMode.HALF_UP);

        SimulationResponse response = new SimulationResponse(
                request.getClientId(),
                request.getVehiculeId(),
                nbJours,
                prixJournalier,
                cat,
                tauxRemise,
                montantBase,
                montantRemise,
                montantTotal
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<Location> createLocation(@Valid @RequestBody LocationRequest request) {
        if (request.getDateFinPrevue().isBefore(request.getDateDebut())) {
            throw new InvalidOperationException("La date de fin prévue ne peut pas être antérieure à la date de début");
        }

        // 1. Contrôle de l'éligibilité du client
        EligibiliteDTO eligibilite = clientServiceClient.checkEligibilite(request.getClientId());
        if (!eligibilite.isEligible()) {
            throw new InvalidOperationException("Client non éligible : " + eligibilite.getRaison());
        }

        ClientDTO client = clientServiceClient.getClientById(request.getClientId());

        // 2. Contrôle de la disponibilité du véhicule
        VehiculeDTO vehicule = vehiculeServiceClient.getVehiculeById(request.getVehiculeId());
        if (!"DISPONIBLE".equalsIgnoreCase(vehicule.getStatut())) {
            throw new InvalidOperationException("Le véhicule " + vehicule.getImmatriculation() + " n'est pas disponible (Statut actuel : " + vehicule.getStatut() + ")");
        }

        if (locationRepository.isVehiculeBooked(request.getVehiculeId(), request.getDateDebut(), request.getDateFinPrevue())) {
            throw new InvalidOperationException("Le véhicule est déjà réservé sur la période demandée");
        }

        // 3. Calcul du prix et application de la remise de fidélité
        long nbJours = ChronoUnit.DAYS.between(request.getDateDebut(), request.getDateFinPrevue());
        if (nbJours <= 0) nbJours = 1;

        BigDecimal prixJournalier = vehicule.getPrixJournalier();
        BigDecimal montantBase = prixJournalier.multiply(BigDecimal.valueOf(nbJours));

        String cat = client.getCategorieClient() != null ? client.getCategorieClient().toUpperCase() : "STANDARD";
        double taux = 0.0;
        if ("VIP".equals(cat)) {
            taux = remiseVip;
        } else if ("FIDELE".equals(cat)) {
            taux = remiseFidele;
        }

        BigDecimal montantRemise = montantBase.multiply(BigDecimal.valueOf(taux)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal montantTotal = montantBase.subtract(montantRemise).setScale(2, RoundingMode.HALF_UP);

        Location location = new Location(
                null,
                request.getClientId(),
                request.getVehiculeId(),
                request.getDateDebut(),
                request.getDateFinPrevue(),
                null,
                vehicule.getKilometrage(),
                null,
                prixJournalier,
                montantTotal,
                BigDecimal.ZERO,
                StatutLocation.RESERVEE,
                LocalDateTime.now()
        );

        Location saved = locationRepository.save(location);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/{id}/depart")
    public ResponseEntity<Location> demarrerLocation(@PathVariable("id") Long id) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location avec l'ID " + id + " introuvable"));

        if (location.getStatut() != StatutLocation.RESERVEE) {
            throw new InvalidOperationException("Seule une réservation au statut RESERVEE peut être démarrée (Statut actuel: " + location.getStatut() + ")");
        }

        // Récupérer le véhicule et mettre à jour son statut à LOUE
        VehiculeDTO vehicule = vehiculeServiceClient.getVehiculeById(location.getVehiculeId());
        vehiculeServiceClient.updateStatut(location.getVehiculeId(), new StatutUpdateDTO("LOUE"));

        location.setKmDepart(vehicule.getKilometrage());
        location.setStatut(StatutLocation.EN_COURS);

        Location updated = locationRepository.save(location);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/retour")
    public ResponseEntity<Location> retournerVehicule(
            @PathVariable("id") Long id,
            @Valid @RequestBody RetourRequest request) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location avec l'ID " + id + " introuvable"));

        if (location.getStatut() != StatutLocation.EN_COURS) {
            throw new InvalidOperationException("Seule une location EN_COURS peut être clôturée (Statut actuel: " + location.getStatut() + ")");
        }

        if (request.getKmRetour() < location.getKmDepart()) {
            throw new InvalidOperationException("Le kilométrage de retour (" + request.getKmRetour() + ") ne peut pas être inférieur au kilométrage de départ (" + location.getKmDepart() + ")");
        }

        LocalDate dateRetour = request.getDateRetourEffectif() != null ? request.getDateRetourEffectif() : LocalDate.now();
        location.setDateRetourEffectif(dateRetour);
        location.setKmRetour(request.getKmRetour());

        // Calcul pénalités de retard : 1.5 * prixJournalier par jour de retard
        BigDecimal penalite = BigDecimal.ZERO;
        if (dateRetour.isAfter(location.getDateFinPrevue())) {
            long joursRetard = ChronoUnit.DAYS.between(location.getDateFinPrevue(), dateRetour);
            BigDecimal tauxPenalite = location.getPrixJournalierApplique().multiply(BigDecimal.valueOf(multiplicateurPenaliteRetard));
            penalite = tauxPenalite.multiply(BigDecimal.valueOf(joursRetard)).setScale(2, RoundingMode.HALF_UP);
            log.info("Pénalité calculée pour location ID {}: {} jours de retard = {} DT", id, joursRetard, penalite);
        }

        location.setPenalite(penalite);
        location.setMontantTotal(location.getMontantTotal().add(penalite));
        location.setStatut(StatutLocation.TERMINEE);

        // Mise à jour du véhicule : DISPONIBLE et nouveau kilométrage
        try {
            vehiculeServiceClient.updateStatut(location.getVehiculeId(), new StatutUpdateDTO("DISPONIBLE", request.getKmRetour()));
        } catch (Exception e) {
            log.error("Erreur lors de la mise à jour du statut du véhicule: {}", e.getMessage());
        }

        Location savedLocation = locationRepository.save(location);

        // Mise à jour automatique de la catégorie de fidélité du client
        try {
            long locationsTerminees = locationRepository.countTermineesByClientId(location.getClientId());
            if (locationsTerminees >= 15) {
                clientServiceClient.updateCategorie(location.getClientId(), new CategorieUpdateDTO("VIP"));
                log.info("Client ID {} promu automatiquement en catégorie VIP ({} locations)", location.getClientId(), locationsTerminees);
            } else if (locationsTerminees >= 5) {
                clientServiceClient.updateCategorie(location.getClientId(), new CategorieUpdateDTO("FIDELE"));
                log.info("Client ID {} promu automatiquement en catégorie FIDELE ({} locations)", location.getClientId(), locationsTerminees);
            }
        } catch (Exception e) {
            log.warn("Impossible de mettre à jour la catégorie de fidélité pour le client {}: {}", location.getClientId(), e.getMessage());
        }

        return ResponseEntity.ok(savedLocation);
    }

    @PatchMapping("/{id}/annulation")
    public ResponseEntity<Location> annulerLocation(@PathVariable("id") Long id) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location avec l'ID " + id + " introuvable"));

        if (location.getStatut() == StatutLocation.TERMINEE || location.getStatut() == StatutLocation.ANNULEE) {
            throw new InvalidOperationException("Impossible d'annuler une location déjà " + location.getStatut());
        }

        if (location.getStatut() == StatutLocation.EN_COURS) {
            // Repasser le véhicule à DISPONIBLE
            vehiculeServiceClient.updateStatut(location.getVehiculeId(), new StatutUpdateDTO("DISPONIBLE"));
        }

        location.setStatut(StatutLocation.ANNULEE);
        Location updated = locationRepository.save(location);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/statistiques")
    public ResponseEntity<StatistiquesDTO> getStatistiques() {
        List<Location> all = locationRepository.findAll();

        BigDecimal caTotal = all.stream()
                .filter(l -> l.getStatut() == StatutLocation.TERMINEE || l.getStatut() == StatutLocation.EN_COURS)
                .map(Location::getMontantTotal)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        YearMonth currentMonth = YearMonth.now();
        BigDecimal caMois = all.stream()
                .filter(l -> l.getStatut() == StatutLocation.TERMINEE || l.getStatut() == StatutLocation.EN_COURS)
                .filter(l -> YearMonth.from(l.getDateCreation()).equals(currentMonth))
                .map(Location::getMontantTotal)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long enCours = all.stream().filter(l -> l.getStatut() == StatutLocation.EN_COURS).count();
        long reservees = all.stream().filter(l -> l.getStatut() == StatutLocation.RESERVEE).count();
        long terminees = all.stream().filter(l -> l.getStatut() == StatutLocation.TERMINEE).count();
        long annulees = all.stream().filter(l -> l.getStatut() == StatutLocation.ANNULEE).count();

        // Calcul du taux d'occupation (parc de 7 véhicules dans notre seed)
        double tauxOccupation = 0.0;
        int totalParc = 7;
        tauxOccupation = Math.min(100.0, ((double) enCours / totalParc) * 100.0);

        // Top véhicules les plus loués
        Map<Long, Long> countsByVehicule = all.stream()
                .filter(l -> l.getStatut() != StatutLocation.ANNULEE)
                .collect(Collectors.groupingBy(Location::getVehiculeId, Collectors.counting()));

        List<TopVehiculeDTO> topVehicules = new ArrayList<>();
        countsByVehicule.entrySet().stream()
                .sorted(Map.Entry.<Long, Long>comparingByValue().reversed())
                .limit(5)
                .forEach(entry -> {
                    try {
                        VehiculeDTO v = vehiculeServiceClient.getVehiculeById(entry.getKey());
                        topVehicules.add(new TopVehiculeDTO(entry.getKey(), v.getImmatriculation(), v.getMarque(), v.getModele(), entry.getValue()));
                    } catch (Exception e) {
                        topVehicules.add(new TopVehiculeDTO(entry.getKey(), "N/A", "Véhicule #" + entry.getKey(), "", entry.getValue()));
                    }
                });

        Map<String, Long> repartition = new HashMap<>();
        repartition.put("RESERVEE", reservees);
        repartition.put("EN_COURS", enCours);
        repartition.put("TERMINEE", terminees);
        repartition.put("ANNULEE", annulees);

        StatistiquesDTO stats = new StatistiquesDTO();
        stats.setChiffreAffairesTotal(caTotal);
        stats.setChiffreAffairesMoisCourant(caMois);
        stats.setTauxOccupation(Math.round(tauxOccupation * 10.0) / 10.0);
        stats.setTotalLocations(all.size());
        stats.setLocationsEnCours(enCours);
        stats.setLocationsReservees(reservees);
        stats.setLocationsTerminees(terminees);
        stats.setLocationsAnnulees(annulees);
        stats.setTopVehicules(topVehicules);
        stats.setRepartitionStatuts(repartition);

        return ResponseEntity.ok(stats);
    }
}
