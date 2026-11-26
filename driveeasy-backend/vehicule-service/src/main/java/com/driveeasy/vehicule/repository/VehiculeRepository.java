package com.driveeasy.vehicule.repository;

import com.driveeasy.vehicule.model.BoiteVitesse;
import com.driveeasy.vehicule.model.Carburant;
import com.driveeasy.vehicule.model.StatutVehicule;
import com.driveeasy.vehicule.model.Vehicule;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Repository
public class VehiculeRepository {

    private final Map<Long, Vehicule> storage = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(0);

    @PostConstruct
    public void initData() {
        // Jeu de données initial en mémoire (strictement RAM)
        save(new Vehicule(null, "240-TN-1024", "Peugeot", "208 Allure", 2023,
                "Gris Shark", Carburant.ESSENCE, BoiteVitesse.MANUELLE, 5,
                24500, new BigDecimal("85.00"), StatutVehicule.DISPONIBLE,
                "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "238-TN-4589", "Renault", "Clio 5 RS Line", 2024,
                "Bleu Iron", Carburant.HYBRIDE, BoiteVitesse.AUTOMATIQUE, 5,
                11200, new BigDecimal("95.00"), StatutVehicule.DISPONIBLE,
                "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "235-TN-7812", "Volkswagen", "Golf 8 Life", 2023,
                "Blanc Pur", Carburant.DIESEL, BoiteVitesse.AUTOMATIQUE, 5,
                38000, new BigDecimal("120.00"), StatutVehicule.LOUE,
                "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "242-TN-3301", "Tesla", "Model 3 Long Range", 2024,
                "Noir Perle", Carburant.ELECTRIQUE, BoiteVitesse.AUTOMATIQUE, 5,
                8900, new BigDecimal("190.00"), StatutVehicule.DISPONIBLE,
                "https://images.unsplash.com/photo-1536700503339-1e4b06520771?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "230-TN-9914", "Hyundai", "Tucson N-Line", 2022,
                "Rouge Flamme", Carburant.HYBRIDE, BoiteVitesse.AUTOMATIQUE, 5,
                52000, new BigDecimal("140.00"), StatutVehicule.DISPONIBLE,
                "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "225-TN-1188", "Mercedes-Benz", "Classe A 200", 2022,
                "Gris Montagne", Carburant.ESSENCE, BoiteVitesse.AUTOMATIQUE, 5,
                67000, new BigDecimal("175.00"), StatutVehicule.MAINTENANCE,
                "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80"));

        save(new Vehicule(null, "244-TN-5520", "BMW", "Série 3 320d", 2024,
                "Blanc Minéral", Carburant.DIESEL, BoiteVitesse.AUTOMATIQUE, 5,
                15000, new BigDecimal("210.00"), StatutVehicule.DISPONIBLE,
                "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80"));
    }

    public List<Vehicule> findAll() {
        return new ArrayList<>(storage.values());
    }

    public Optional<Vehicule> findById(Long id) {
        return Optional.ofNullable(storage.get(id));
    }

    public Optional<Vehicule> findByImmatriculation(String immatriculation) {
        if (immatriculation == null) return Optional.empty();
        return storage.values().stream()
                .filter(v -> immatriculation.equalsIgnoreCase(v.getImmatriculation()))
                .findFirst();
    }

    public boolean existsByImmatriculation(String immatriculation) {
        return findByImmatriculation(immatriculation).isPresent();
    }

    public Vehicule save(Vehicule vehicule) {
        if (vehicule.getId() == null) {
            vehicule.setId(idSequence.incrementAndGet());
        }
        storage.put(vehicule.getId(), vehicule);
        return vehicule;
    }

    public boolean deleteById(Long id) {
        return storage.remove(id) != null;
    }

    public List<Vehicule> findFiltered(String marque, Carburant carburant, StatutVehicule statut, BigDecimal prixMax) {
        return storage.values().stream()
                .filter(v -> marque == null || marque.isBlank() || v.getMarque().toLowerCase().contains(marque.toLowerCase()) || v.getModele().toLowerCase().contains(marque.toLowerCase()))
                .filter(v -> carburant == null || v.getCarburant() == carburant)
                .filter(v -> statut == null || v.getStatut() == statut)
                .filter(v -> prixMax == null || v.getPrixJournalier().compareTo(prixMax) <= 0)
                .sorted(Comparator.comparing(Vehicule::getId))
                .collect(Collectors.toList());
    }

    public List<Vehicule> findDisponibles() {
        return storage.values().stream()
                .filter(v -> v.getStatut() == StatutVehicule.DISPONIBLE)
                .sorted(Comparator.comparing(Vehicule::getPrixJournalier))
                .collect(Collectors.toList());
    }
}
