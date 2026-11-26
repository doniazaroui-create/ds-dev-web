# 🚗 DriveEasy Backend — Plateforme Microservices de Location de Véhicules

> **Projet Universitaire SESAME** — Licence Informatique et Multimédia (LIM3 B/C)  
> **Module :** Développement d'applications web et multimédia (J2EE, .Net..)  
> **Enseignant :** Karim Ben Romdhane  
> **Auteur :** Projet Individuel DriveEasy  

---

## 📌 1. Présentation du Projet
**DriveEasy** est une plateforme moderne et scalable de location de véhicules conçue selon une **architecture microservices distribuée** avec l'écosystème **Spring Cloud** et **Java 21**.

Elle permet la gestion complète de :
- 🚙 **Parc automobile :** Disponibilité, caractéristiques techniques, tarifs journaliers, maintenance.
- 👥 **Clients & Permis :** Éligibilité en temps réel (âge ≥ 21 ans, permis valide), historique et fidélisation automatique (`STANDARD` ➔ `FIDELE` après 5 locations ➔ `VIP` après 15 locations).
- 📋 **Cycle de vie des locations :** Réservation, départ (mise en location), retour (calcul kilométrique et pénalités de retard 1.5×), annulation.
- 📊 **Tableau de bord & Statistiques :** Chiffre d'affaires mensuel/total, taux d'occupation du parc, top véhicules.

---

## 🏗️ 2. Architecture Technique et Cartographie des Ports

```
                          [ Client Web / Frontend Angular 4200 ]
                                            │
                                            ▼
                           [ API Gateway (Spring Cloud - 8080) ]
                                            │ (lb://)
               ┌────────────────────────────┼────────────────────────────┐
               ▼                            ▼                            ▼
   [ vehicule-service (8081) ]   [ client-service (8082) ]   [ location-service (8083) ]
               ▲                            ▲                            ▲
               └────────────────────────────┴────────────────────────────┘
                                            │ (Enregistrement & Découverte)
                         [ Service Registry (Eureka - 8761) ]
                                            ▲
                                            │ (Configuration Centralisée)
                      [ Config Server (Spring Cloud Config - 8888) ]
                                            │
                                            ▼
                         [ Distributed Tracing (Zipkin - 9411) ]
```

| Composant | Technologie | Port | Rôle |
| :--- | :--- | :---: | :--- |
| **Service Registry** | Spring Cloud Netflix Eureka | **8761** | Annuaire des services et découverte dynamique |
| **Config Server** | Spring Cloud Config Server | **8888** | Configuration centralisée externalisée (profil `native`) |
| **vehicule-service** | Spring Boot 3.2 / Web | **8081** | Gestion du parc de véhicules, catégories et statuts |
| **client-service** | Spring Boot 3.2 / Web | **8082** | Gestion de l'identité des clients, validité du permis, fidélité |
| **location-service** | Spring Boot 3.2 / OpenFeign | **8083** | Orchestrateur des locations, calcul des prix et pénalités |
| **API Gateway** | Spring Cloud Gateway (Reactive) | **8080** | Point d'entrée unique, routage `StripPrefix=1`, CORS, logging |
| **Monitoring** | Zipkin (Docker) | **9411** | Traçage distribué des requêtes inter-services |

---

## ⚙️ 3. Prérequis
- **Java Development Kit (JDK) 21**
- **Apache Maven 3.9+**
- **Docker & Docker Compose** (pour Zipkin)

---

## 🚀 4. Guide de Démarrage Pas à Pas

### Étape 1 : Démarrer Zipkin (Monitoring)
Dans le dossier `driveeasy-backend` :
```bash
docker-compose up -d
```
> Interface Web Zipkin accessible sur : `http://localhost:9411`

---

### Étape 2 : Démarrer le Service Registry (Eureka Server)
```bash
cd service-registry
mvn spring-boot:run
```
> Tableau de bord Eureka accessible sur : `http://localhost:8761`

---

### Étape 3 : Démarrer le Config Server
```bash
cd ../config-server
mvn spring-boot:run
```
> Vérification de la configuration : `http://localhost:8888/vehicule-service/default`

---

### Étape 4 : Démarrer les Microservices Métier (3 Terminaux distincts)

**Terminal 1 — vehicule-service (Port 8081) :**
```bash
cd ../vehicule-service
mvn spring-boot:run
```

**Terminal 2 — client-service (Port 8082) :**
```bash
cd ../client-service
mvn spring-boot:run
```

**Terminal 3 — location-service (Port 8083) :**
```bash
cd ../location-service
mvn spring-boot:run
```

---

### Étape 5 : Démarrer l'API Gateway (Port 8080)
```bash
cd ../api-gateway
mvn spring-boot:run
```

---

## 🧪 5. Jeux de Données et Tests des Endpoints

### 5.1 Véhicules (`/api/vehicules`)
| Méthode | Endpoint Gateway | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:8080/api/vehicules` | Liste de tous les véhicules (avec filtres optionnels) |
| `GET` | `http://localhost:8080/api/vehicules/1` | Détails du véhicule #1 |
| `GET` | `http://localhost:8080/api/vehicules/disponibles` | Liste des véhicules disponibles |
| `POST` | `http://localhost:8080/api/vehicules` | Ajouter un véhicule |
| `PUT` | `http://localhost:8080/api/vehicules/1` | Modifier un véhicule |
| `PATCH` | `http://localhost:8080/api/vehicules/1/statut` | Changer le statut (`DISPONIBLE`, `LOUE`, `MAINTENANCE`) |
| `DELETE` | `http://localhost:8080/api/vehicules/1` | Supprimer (interdit si loué) |

### 5.2 Clients (`/api/clients`)
| Méthode | Endpoint Gateway | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:8080/api/clients` | Liste des clients (avec recherche par nom/CIN/email) |
| `GET` | `http://localhost:8080/api/clients/1` | Détails du client #1 |
| `GET` | `http://localhost:8080/api/clients/1/eligibilite` | Vérifie l'éligibilité (âge ≥ 21 ans et permis valide) |
| `POST` | `http://localhost:8080/api/clients` | Créer un client (CIN, email, permis uniques) |
| `PUT` | `http://localhost:8080/api/clients/1` | Modifier un client |
| `PATCH` | `http://localhost:8080/api/clients/1/categorie` | Mettre à jour la catégorie (`STANDARD`, `FIDELE`, `VIP`) |

### 5.3 Locations (`/api/locations`)
| Méthode | Endpoint Gateway | Description |
| :--- | :--- | :--- |
| `GET` | `http://localhost:8080/api/locations` | Liste filtrée des locations |
| `GET` | `http://localhost:8080/api/locations/1` | Détail enrichi (agrégation client + véhicule) |
| `POST` | `http://localhost:8080/api/locations/simulation` | Simulation du prix avec remise sans créer |
| `POST` | `http://localhost:8080/api/locations` | Création d'une réservation (vérification éligibilité + disponibilité) |
| `PATCH` | `http://localhost:8080/api/locations/1/depart` | Démarrer la location (véhicule passe à `LOUE`) |
| `PATCH` | `http://localhost:8080/api/locations/1/retour` | Clôture de location (calcul km et pénalités de retard) |
| `PATCH` | `http://localhost:8080/api/locations/1/annulation` | Annuler une location |
| `GET` | `http://localhost:8080/api/locations/statistiques` | Statistiques globales (CA, taux d'occupation, top véhicules) |

---

## 🔎 6. Observabilité et Traçage Distribué avec Zipkin
Chaque requête passant par l'API Gateway génère un `traceId` unique qui est propagé à travers les microservices via les en-têtes B3 / W3C.
- Ouvrez `http://localhost:9411`
- Cliquez sur **Run Query**
- Vous observerez le graphe complet :  
  `api-gateway` ➔ `location-service` ➔ `client-service` & `vehicule-service` avec la décomposition des latences en millisecondes.
