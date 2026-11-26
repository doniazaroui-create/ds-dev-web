package com.driveeasy.client.repository;

import com.driveeasy.client.model.CategorieClient;
import com.driveeasy.client.model.Client;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Repository
public class ClientRepository {

    private final Map<Long, Client> storage = new ConcurrentHashMap<>();
    private final AtomicLong idSequence = new AtomicLong(0);

    @PostConstruct
    public void initData() {
        // Jeu de données initial en mémoire (strictement RAM)
        save(new Client(null, "09876543", "Ben Salem", "Ahmed",
                LocalDate.of(1995, 4, 12), "ahmed.bensalem@gmail.com", "+216 98 123 456",
                "Avenue Habib Bourguiba, Tunis", "TN-95-10452",
                LocalDate.of(2030, 8, 20), CategorieClient.STANDARD, LocalDate.of(2024, 1, 15)));

        save(new Client(null, "07654321", "Trabelsi", "Sonia",
                LocalDate.of(1988, 11, 23), "sonia.trabelsi@yahoo.fr", "+216 22 654 321",
                "Ennasr 2, Ariana", "TN-88-99214",
                LocalDate.of(2028, 5, 14), CategorieClient.FIDELE, LocalDate.of(2023, 6, 10)));

        save(new Client(null, "04567890", "Gharbi", "Mehdi",
                LocalDate.of(1982, 7, 5), "mehdi.gharbi@corporate.tn", "+216 55 789 012",
                "Les Berges du Lac 2, Tunis", "TN-82-44109",
                LocalDate.of(2032, 12, 1), CategorieClient.VIP, LocalDate.of(2022, 3, 4)));

        save(new Client(null, "11223344", "Drissi", "Yassine",
                LocalDate.of(2002, 9, 18), "yassine.drissi@outlook.com", "+216 29 443 322",
                "Sousse Ville, Sousse", "TN-02-88123",
                LocalDate.of(2029, 3, 10), CategorieClient.STANDARD, LocalDate.of(2024, 9, 1)));

        // Cas de test avec permis expiré (pour démonstration des alertes)
        save(new Client(null, "01234567", "Mansouri", "Karim",
                LocalDate.of(1993, 2, 14), "karim.mansouri@gmail.com", "+216 97 001 002",
                "La Marsa, Tunis", "TN-93-00122",
                LocalDate.of(2023, 1, 1), CategorieClient.STANDARD, LocalDate.of(2023, 1, 1)));
    }

    public List<Client> findAll() {
        return new ArrayList<>(storage.values());
    }

    public Optional<Client> findById(Long id) {
        return Optional.ofNullable(storage.get(id));
    }

    public Optional<Client> findByCin(String cin) {
        if (cin == null) return Optional.empty();
        return storage.values().stream()
                .filter(c -> cin.equalsIgnoreCase(c.getCin()))
                .findFirst();
    }

    public Optional<Client> findByEmail(String email) {
        if (email == null) return Optional.empty();
        return storage.values().stream()
                .filter(c -> email.equalsIgnoreCase(c.getEmail()))
                .findFirst();
    }

    public Optional<Client> findByNumeroPermis(String numeroPermis) {
        if (numeroPermis == null) return Optional.empty();
        return storage.values().stream()
                .filter(c -> numeroPermis.equalsIgnoreCase(c.getNumeroPermis()))
                .findFirst();
    }

    public boolean existsByCin(String cin) {
        return findByCin(cin).isPresent();
    }

    public boolean existsByEmail(String email) {
        return findByEmail(email).isPresent();
    }

    public boolean existsByNumeroPermis(String numeroPermis) {
        return findByNumeroPermis(numeroPermis).isPresent();
    }

    public Client save(Client client) {
        if (client.getId() == null) {
            client.setId(idSequence.incrementAndGet());
        }
        if (client.getDateInscription() == null) {
            client.setDateInscription(LocalDate.now());
        }
        if (client.getCategorieClient() == null) {
            client.setCategorieClient(CategorieClient.STANDARD);
        }
        storage.put(client.getId(), client);
        return client;
    }

    public boolean deleteById(Long id) {
        return storage.remove(id) != null;
    }

    public List<Client> search(String query) {
        if (query == null || query.isBlank()) {
            return findAll();
        }
        String q = query.toLowerCase().trim();
        return storage.values().stream()
                .filter(c -> (c.getNom() != null && c.getNom().toLowerCase().contains(q))
                        || (c.getPrenom() != null && c.getPrenom().toLowerCase().contains(q))
                        || (c.getCin() != null && c.getCin().toLowerCase().contains(q))
                        || (c.getEmail() != null && c.getEmail().toLowerCase().contains(q)))
                .sorted(Comparator.comparing(Client::getId))
                .collect(Collectors.toList());
    }
}
