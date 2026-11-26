package com.driveeasy.location.repository;

import com.driveeasy.location.model.Location;
import com.driveeasy.location.model.StatutLocation;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Repository
public class LocationRepository {

    private final Map<Long, Location> storage = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(0);

    @PostConstruct
    public void initData() {
        // Jeu de données initial pour démonstration
        LocalDate today = LocalDate.now();

        // Location 1: Terminée (Client 1, Véhicule 1)
        save(new Location(null, 1L, 1L,
                today.minusDays(10), today.minusDays(7), today.minusDays(7),
                24245, 24500, new BigDecimal("85.00"), new BigDecimal("255.00"),
                BigDecimal.ZERO, StatutLocation.TERMINEE, LocalDateTime.now().minusDays(10)));

        // Location 2: En cours (Client 2, Véhicule 3)
        save(new Location(null, 2L, 3L,
                today.minusDays(2), today.plusDays(3), null,
                37800, null, new BigDecimal("120.00"), new BigDecimal("570.00"), // 5 jours * 120 * 0.95 (Fidèle 5%)
                BigDecimal.ZERO, StatutLocation.EN_COURS, LocalDateTime.now().minusDays(2)));

        // Location 3: Réservée (Client 3, Véhicule 4)
        save(new Location(null, 3L, 4L,
                today.plusDays(2), today.plusDays(6), null,
                8900, null, new BigDecimal("190.00"), new BigDecimal("684.00"), // 4 jours * 190 * 0.90 (VIP 10%)
                BigDecimal.ZERO, StatutLocation.RESERVEE, LocalDateTime.now().minusDays(1)));
    }

    public List<Location> findAll() {
        return new ArrayList<>(storage.values());
    }

    public Optional<Location> findById(Long id) {
        return Optional.ofNullable(storage.get(id));
    }

    public Location save(Location location) {
        if (location.getId() == null) {
            location.setId(idSequence.incrementAndGet());
        }
        if (location.getDateCreation() == null) {
            location.setDateCreation(LocalDateTime.now());
        }
        storage.put(location.getId(), location);
        return location;
    }

    public boolean deleteById(Long id) {
        return storage.remove(id) != null;
    }

    public List<Location> findByClientId(Long clientId) {
        return storage.values().stream()
                .filter(l -> Objects.equals(l.getClientId(), clientId))
                .sorted(Comparator.comparing(Location::getId).reversed())
                .collect(Collectors.toList());
    }

    public List<Location> findByVehiculeId(Long vehiculeId) {
        return storage.values().stream()
                .filter(l -> Objects.equals(l.getVehiculeId(), vehiculeId))
                .sorted(Comparator.comparing(Location::getId).reversed())
                .collect(Collectors.toList());
    }

    public long countTermineesByClientId(Long clientId) {
        return storage.values().stream()
                .filter(l -> Objects.equals(l.getClientId(), clientId) && l.getStatut() == StatutLocation.TERMINEE)
                .count();
    }

    public boolean isVehiculeBooked(Long vehiculeId, LocalDate dateDebut, LocalDate dateFin) {
        return storage.values().stream()
                .filter(l -> Objects.equals(l.getVehiculeId(), vehiculeId))
                .filter(l -> l.getStatut() == StatutLocation.RESERVEE || l.getStatut() == StatutLocation.EN_COURS)
                .anyMatch(l -> {
                    LocalDate start = l.getDateDebut();
                    LocalDate end = l.getDateFinPrevue();
                    // Chevauchement de périodes : (start <= dateFin) et (end >= dateDebut)
                    return !(dateFin.isBefore(start) || dateDebut.isAfter(end));
                });
    }

    public List<Location> findFiltered(StatutLocation statut, Long clientId, Long vehiculeId, LocalDate dateDebut, LocalDate dateFin) {
        return storage.values().stream()
                .filter(l -> statut == null || l.getStatut() == statut)
                .filter(l -> clientId == null || Objects.equals(l.getClientId(), clientId))
                .filter(l -> vehiculeId == null || Objects.equals(l.getVehiculeId(), vehiculeId))
                .filter(l -> dateDebut == null || !l.getDateDebut().isBefore(dateDebut))
                .filter(l -> dateFin == null || !l.getDateFinPrevue().isAfter(dateFin))
                .sorted(Comparator.comparing(Location::getId).reversed())
                .collect(Collectors.toList());
    }
}
