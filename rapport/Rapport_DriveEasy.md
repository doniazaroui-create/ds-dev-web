# RAPPORT DE PROJET — Plateforme de location de véhicules : « DriveEasy »

**ÉCOLE SUPÉRIEURE PRIVÉE D'INGÉNIERIE ET DE TECHNOLOGIE (SESAME)**  
**Licence en Informatique et Multimédia — LIM3 B**  
**Module :** Développement d'applications web et multimédia (J2EE, .Net..)  
**Élaboré par :** Zaroui Donia (LIM3 B)  
**Enseignant responsable :** M. Karim Ben Romdhane (`karim.benromdhane@sesame.com.tn`)  
**Type de travail :** Projet Individuel de Fin de Module  
**Année Universitaire :** 2026 – 2027  
**Date de remise :** Jeudi 19 Novembre 2026  

---

## TABLE DES MATIÈRES

1. [Introduction et Contexte du Projet](#1-introduction-et-contexte-du-projet)
   - 1.1 Contexte et problématique
   - 1.2 Objectifs métier et pédagogiques
   - 1.3 Périmètre fonctionnel
2. [Analyse et Conception](#2-analyse-et-conception)
   - 2.1 Analyse des besoins fonctionnels et non-fonctionnels
   - 2.2 Acteurs du système et cas d'utilisation
   - 2.3 Modèle de données par microservice
   - 2.4 Justification des choix technologiques et d'architecture
3. [Architecture Globale du Système](#3-architecture-globale-du-système)
   - 3.1 Schéma synoptique de l'architecture cible
   - 3.2 Matrice des ports et des rôles
   - 3.3 Flux de communication inter-services et résilience
4. [Réalisation Backend (Spring Boot 3.x / Spring Cloud / Java 21)](#4-réalisation-backend)
   - 4.1 Service Registry (Eureka Server - Port 8761)
   - 4.2 Serveur de Configuration Centralisée (Config Server - Port 8888)
   - 4.3 Microservice vehicule-service (Port 8081)
   - 4.4 Microservice client-service (Port 8082)
   - 4.5 Microservice location-service (Port 8083 - Orchestrateur Feign)
   - 4.6 API Gateway (Spring Cloud Gateway - Port 8080)
   - 4.7 Traçage Distribué et Observabilité avec Zipkin (Port 9411)
5. [Réalisation Frontend Angular (Bonus +4 points)](#5-réalisation-frontend-angular)
   - 5.1 Architecture des composants standalone et services
   - 5.2 Présentation et description des 8 écrans
6. [Conclusion et Perspectives](#6-conclusion-et-perspectives)
7. [Annexes & Guide d'Exécution](#7-annexes--guide-dexécution)

---

## 1. INTRODUCTION ET CONTEXTE DU PROJET

### 1.1 Contexte et problématique
La société **DriveEasy** est une entreprise spécialisée dans la location de véhicules de courte et moyenne durée. Historiquement, son système d'information reposait sur une application monolithique J2EE. Avec la croissance rapide du parc automobile et du portefeuille client, cette architecture centralisée a montré ses limites :
- **Difficultés de scalabilité :** Toute montée en charge sur la consultation du catalogue impactait l'ensemble des modules comptables et de réservation.
- **Déploiements risqués :** Une anomalie dans le calcul des pénalités de retard pouvait immobiliser l'intégralité du portail des agents.
- **Couplage fort des données :** Le partage d'une base de données unique empêchait l'indépendance des modules.

Face à ces défis, le projet consiste en une refonte complète vers une **architecture microservices distribuée moderne**, basée sur l'écosystème **Spring Cloud** et **Java 21**, accompagnée d'une application frontend **Angular (composants standalone)** pour les agents d'agence.

### 1.2 Objectifs métier et pédagogiques
- **Objectifs métier :**
  - Fluidifier la gestion du parc automobile en temps réel (statuts : DISPONIBLE, LOUE, EN_MAINTENANCE).
  - Contrôler systématiquement l'éligibilité des conducteurs (validité du permis, statut de suspension).
  - Automatiser la simulation tarifaire, l'application de remises de fidélité et le calcul des pénalités de retard (1.5× le prix journalier).
  - Fournir des indicateurs de performance décisionnels (taux d'occupation, chiffre d'affaires, classement des véhicules les plus loués).
- **Objectifs pédagogiques (Cahier des Charges SESAME) :**
  - Mise en œuvre concrète du paradigme Microservices avec Spring Boot 3.x et Java 21.
  - Découverte dynamique de services via **Netflix Eureka**.
  - Centralisation et externalisation de la configuration avec **Spring Cloud Config**.
  - Orchestration synchrone déclarative avec **OpenFeign**.
  - Point d'entrée unifié, routage dynamique, Load Balancing (`lb://`), filtrage et CORS avec **Spring Cloud Gateway**.
  - Observabilité et traçage distribué avec **Micrometer Tracing** et **Zipkin**.
  - Stockage exclusif en mémoire vive (**RAM** via `ConcurrentHashMap`), sans base de données relationnelle ou NoSQL, conformément à l'exigence formelle du sujet.

### 1.3 Périmètre fonctionnel
Le système couvre l'intégralité du cycle de vie de la location :
1. Gestion des véhicules (catalogue, filtres par carburant, boîte de vitesse, maintenance).
2. Gestion des clients (profils, vérification de validité du permis, scoring fidélité).
3. Création, suivi, prolongation et retour de location avec calcul automatique du coût réel et des pénalités.
4. Tableau de bord analytique et statistiques en temps réel.

---

## 2. ANALYSE ET CONCEPTION

### 2.1 Analyse des besoins
- **Besoins fonctionnels :**
  - CRUD Véhicules avec recherche avancée et passage automatique à l'état `EN_MAINTENANCE`.
  - CRUD Clients avec validation métier (validité du permis > 0 jour et permis non suspendu).
  - Simulation financière instantanée avant validation de la réservation.
  - Gestion du cycle de vie de la location : EN_COURS -> TERMINEE / ANNULEE.
  - Restitution avec relevé kilométrique et pénalité journalière de 1.5× en cas de restitution tardive.
  - Promotion automatique de la catégorie client (STANDARD -> PREMIUM -> VIP) dès franchissement des seuils de locations.
- **Besoins non-fonctionnels :**
  - Zéro base de données (données conservées en mémoire RAM thread-safe).
  - Temps de réponse inférieur à 150 ms sur l'API Gateway.
  - Découplage complet entre l'IHM Angular et les microservices métier (l'API Gateway étant le seul interlocuteur).

### 2.2 Acteurs et Cas d'Utilisation
- **Agent d'accueil :** Consulte le catalogue, inscrit les nouveaux clients, simule et valide les locations, gère les retours.
- **Responsable de parc :** Modifie le statut des véhicules, planifie les entretiens techniques, suit le taux d'occupation.
- **Administrateur / Gestionnaire :** Supervise les statistiques financières, le chiffre d'affaires total et la traçabilité des requêtes via Zipkin.

```
 +-----------------------------------------------------------------------------------+
 |                             CAS D'UTILISATION PRINCIPAUX                         |
 +-----------------------------------------------------------------------------------+
 |  Agent d'Accueil        --> [Consulter Catalogue & Disponibilités]                |
 |                         --> [Vérifier Éligibilité Client (Permis valide)]         |
 |                         --> [Simuler Devis (Remises 5% / 10%)]                    |
 |                         --> [Enregistrer Location & Affecter Véhicule]           |
 |                         --> [Effectuer Restitution (Calcul Pénalités & Km)]       |
 |                                                                                   |
 |  Responsable de Parc    --> [Ajouter / Mettre en Maintenance un Véhicule]         |
 |                                                                                   |
 |  Gestionnaire           --> [Visualiser Dashboard & Statistiques de Flotte]       |
 |                         --> [Suivre les Traces Distribuées sur Zipkin]            |
 +-----------------------------------------------------------------------------------+
```

### 2.3 Modèle de données par microservice (Stockage RAM)

Chaque microservice est responsable de son propre agrégat et de son stockage mémoire (`ConcurrentHashMap<Long, Entity>`) :

#### Vehicule Service
- `Vehicule` : `id`, `immatriculation`, `marque`, `modele`, `annee`, `prixJournalier`, `kilometrage`, `carburant` (`ESSENCE`, `DIESEL`, `HYBRIDE`, `ELECTRIQUE`), `boiteVitesse` (`MANUELLE`, `AUTOMATIQUE`), `statut` (`DISPONIBLE`, `LOUE`, `EN_MAINTENANCE`).

#### Client Service
- `Client` : `id`, `nom`, `prenom`, `email`, `telephone`, `numeroPermis`, `dateDelivrancePermis`, `permisValide`, `permisSuspendu`, `categorie` (`STANDARD`, `PREMIUM`, `VIP`), `nombreLocationsEffectuees`.

#### Location Service
- `Location` : `id`, `clientRefId`, `vehiculeRefId`, `dateDebut`, `dateFinPrevue`, `dateRetourEffective`, `prixJournalierBase`, `prixTotalEstime`, `prixTotalReel`, `kilometrageDepart`, `kilometrageRetour`, `remiseAppliquee`, `fraisRetard`, `statut` (`EN_COURS`, `TERMINEE`, `ANNULEE`).

---

## 3. ARCHITECTURE GLOBALE DU SYSTÈME

### 3.1 Schéma synoptique

```
                       +-------------------------------+
                       |   Client Browser (Angular)    |
                       |      http://localhost:4200     |
                       +---------------+---------------+
                                       |
                                       | HTTP REST
                                       v
                       +-------------------------------+
                       |      API Gateway (8080)       |
                       |    Spring Cloud Gateway       |
                       |  (CORS, LoggingFilter, lb://) |
                       +---------------+---------------+
                                       |
          +----------------------------+----------------------------+
          | lb://vehicule-service      | lb://client-service        | lb://location-service
          v                            v                            v
+--------------------+       +--------------------+       +--------------------+
|  vehicule-service  |       |   client-service   |       |  location-service  |
|     Port 8081      |       |     Port 8082      |       |     Port 8083      |
|    (RAM Storage)   |       |    (RAM Storage)   |       |    (RAM Storage)   |
+---------+----------+       +---------+----------+       +---+-----------+----+
          |                            |                      |           |
          |                            +<---------------------+           |
          |                              Feign: ClientServiceClient       |
          +<--------------------------------------------------------------+
                                         Feign: VehiculeServiceClient

      ^                                ^                                ^
      | Discovery                      | Discovery                      | Discovery
+-----+--------------------------------+--------------------------------+-----+
|                 Service Registry (Eureka Server) — Port 8761                |
+-----------------------------------------------------------------------------+

      ^                                ^                                ^
      | Centralized Config             | Centralized Config             | Centralized Config
+-----+--------------------------------+--------------------------------+-----+
|                   Config Server (Spring Cloud) — Port 8888                  |
+-----------------------------------------------------------------------------+

      * Tous les services propagent leurs spans de tracing vers Zipkin (Port 9411)
```

### 3.2 Matrice des ports et des technologies

| Composant | Port | Rôle & Responsabilités | Technologies Clés |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `8080` | Point d'entrée unique, routage dynamique, CORS, logging | Spring Cloud Gateway, Reactive WebFlux |
| **vehicule-service** | `8081` | Gestion du parc de véhicules, statuts et compteurs | Spring Boot 3.2, Web, RAM Storage |
| **client-service** | `8082` | Gestion des conducteurs, éligibilité et fidélité | Spring Boot 3.2, Web, RAM Storage |
| **location-service** | `8083` | Orchestration, simulations, retours, pénalités | Spring Boot 3.2, OpenFeign, RAM Storage |
| **service-registry** | `8761` | Annuaire et découverte des microservices | Spring Cloud Netflix Eureka Server |
| **config-server** | `8888` | Serveur de configuration externalisée | Spring Cloud Config Server |
| **zipkin** | `9411` | Collecte et visualisation des traces distribuées | OpenZipkin Docker, Micrometer Tracing |
| **Angular Frontend** | `4200` | Interface utilisateur des agents d'agence (8 écrans) | Angular 22+, Standalone Components, Bootstrap |

### 3.3 Flux inter-services et Diagramme de Séquence (OpenFeign)

Le diagramme ci-après détaille les interactions synchrones lors de la réservation d'un véhicule (`POST /api/locations`) :

```
+-----------------------------------------------------------------------------------------------+
|                 DIAGRAMME DE SÉQUENCE : CRÉATION D'UNE LOCATION (OpenFeign)                   |
+-----------------------------------------------------------------------------------------------+
|                                                                                               |
| [Angular UI]     [API Gateway]    [location-service]   [client-service]   [vehicule-service]  |
|      │                 │                  │                    │                   │          |
|      │ 1. POST /loc    │                  │                    │                   │          |
|      ├────────────────>│                  │                    │                   │          |
|      │                 │ 2. Routage (lb)  │                    │                   │          |
|      │                 ├─────────────────>│                    │                   │          |
|      │                 │                  │ 3. Feign: GET /eligibilite             │          |
|      │                 │                  ├───────────────────>│                   │          |
|      │                 │                  │ 4. 200 OK (Age ≥ 21, Permis Valide)    │          |
|      │                 │                  │<───────────────────┤                   │          |
|      │                 │                  │                                        │          |
|      │                 │                  │ 5. Feign: GET /vehicules/{id}          │          |
|      │                 │                  ├───────────────────────────────────────>│          |
|      │                 │                  │ 6. 200 OK (Statut: DISPONIBLE)         │          |
|      │                 │                  │<───────────────────────────────────────┤          |
|      │                 │                  │                                        │          |
|      │                 │                  │──[ Calcul tarif & Remise fidélité ]──  │          |
|      │                 │                  │──[ Persistance Location en RAM ]─────  │          |
|      │                 │                  │                                        │          |
|      │                 │                  │ 7. Feign: PUT /statut (LOUE)           │          |
|      │                 │                  ├───────────────────────────────────────>│          |
|      │                 │                  │ 8. 200 OK (Statut mis à jour)          │          |
|      │                 │                  │<───────────────────────────────────────┤          |
|      │                 │                  │                                        │          |
|      │                 │                  │ 9. Feign: PUT /categorie (Incrémentation)         |
|      │                 │                  ├───────────────────>│                   │          |
|      │                 │                  │ 10. 200 OK (Fidélité mise à jour)      │          |
|      │                 │                  │<───────────────────┤                   │          |
|      │                 │                  │                                        │          |
|      │                 │ 11. 201 Created  │                                        │          |
|      │                 │<─────────────────┤                                        │          |
|      │ 12. 201 Created │                  │                                        │          |
|      │<────────────────┤                  │                                        │          |
+-----------------------------------------------------------------------------------------------+
```

---

## 4. RÉALISATION BACKEND

### 4.1 Service Registry (Eureka Server - 8761)
- Activé avec `@EnableEurekaServer`.
- Désactivation de l'auto-enregistrement pour lui-même (`register-with-eureka: false`, `fetch-registry: false`).
- Dashboard interactif accessible sur `http://localhost:8761` pour visualiser l'état de santé de toutes les instances.

### 4.2 Config Server (8888)
- Activé avec `@EnableConfigServer`.
- Répertoire de configuration externalisé dans `config-repo/` contenant les fichiers YAML pour chaque service (`vehicule-service.yml`, `client-service.yml`, `location-service.yml`, `api-gateway.yml`).
- Permet de modifier les paramètres des microservices sans recompilation du code Java.

### 4.3 Microservice vehicule-service (8081)
- **Stockage RAM :** `VehiculeRepository` initialisé au démarrage avec un jeu d'essai diversifié (Peugeot 208, Renault Clio V, Tesla Model 3, VW Golf 8, Hyundai Tucson, BMW Série 3, Toyota Yaris Cross).
- **Règles métier :**
  - Contrôle d'unicité de l'immatriculation.
  - Mise à jour atomique du statut (`DISPONIBLE`, `LOUE`, `EN_MAINTENANCE`).
  - Incrémentation du compteur kilométrique lors de la restitution.

### 4.4 Microservice client-service (8082)
- **Vérification d'éligibilité :** Endpoint `/api/clients/{id}/eligibilite` validant si le permis est valide, non expiré et non suspendu.
- **Règles de fidélité :**
  - Client `STANDARD` : < 3 locations.
  - Client `PREMIUM` : entre 3 et 7 locations (5% de remise).
  - Client `VIP` : 8 locations et plus (10% de remise).
- **Jeu d'essai RAM :** Contient des conducteurs réguliers, un conducteur avec permis suspendu et un conducteur avec permis expiré pour valider les cas d'erreur.

### 4.5 Microservice location-service (8083 - Orchestrateur Feign)
- **Clients OpenFeign déclaratifs :**
  - `VehiculeServiceClient` : consultation véhicule et mise à jour de son statut.
  - `ClientServiceClient` : vérification d'éligibilité et promotion de catégorie.
- **Orchestration lors de la création d'une location :**
  1. Appel synchrone à `client-service` pour valider l'éligibilité du conducteur.
  2. Appel synchrone à `vehicule-service` pour s'assurer que le véhicule est `DISPONIBLE`.
  3. Calcul du coût estimé avec application automatique de la réduction liée au statut du client (5% pour `PREMIUM`, 10% pour `VIP`).
  4. Sauvegarde de la location dans la mémoire RAM du microservice.
  5. Appel à `vehicule-service` pour basculer le véhicule à l'état `LOUE`.
  6. Incrémentation du compteur de locations du client et mise à jour éventuelle de sa catégorie.
- **Orchestration lors de la restitution :**
  1. Calcul de la durée réelle.
  2. Détection du retard éventuel et application de la pénalité contractuelle de **1.5× le prix journalier par jour de retard**.
  3. Mise à jour du kilométrage du véhicule dans `vehicule-service`.
  4. Remise du véhicule à l'état `DISPONIBLE`.
  5. Clôture de la location avec le montant total définitif.
- **Statistiques & KPIs :**
  - Endpoint `/api/locations/statistiques` calculant en direct le chiffre d'affaires total, le nombre de locations actives, le taux d'occupation de la flotte et le Top 3 des véhicules les plus rentables.

### 4.6 API Gateway (Spring Cloud Gateway - 8080)
- **Routage avec équilibrage de charge :**
  - `/api/vehicules/**` -> `lb://vehicule-service`
  - `/api/clients/**` -> `lb://client-service`
  - `/api/locations/**` -> `lb://location-service`
- **Configuration CORS :** Configuration WebFlux autorisant explicitement l'origine `http://localhost:4200` avec toutes les méthodes HTTP (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`).
- **Filtre personnalisé (`LoggingGatewayFilter`) :** Interception de chaque requête pour mesurer la latence, afficher la route cible et injecter l'identifiant de corrélation.

### 4.7 Observabilité et Traçage Distribué avec Zipkin
- Intégration de **Micrometer Tracing** avec le pont Brave (`micrometer-tracing-bridge-brave`) et le reporter Zipkin (`zipkin-reporter-brave`).
- Échantillonnage configuré à 100% (`tracing.sampling.probability: 1.0`).
- Chaque appel transitant par l'API Gateway et déclenchant les appels Feign inter-services produit un `traceId` partagé, visualisable dans l'UI Zipkin sur `http://localhost:9411`.

---

## 5. RÉALISATION FRONTEND ANGULAR (BONUS +4)

L'application frontend est développée en **Angular 22+** avec des composants entièrement **Standalone**, consommant exclusivement les endpoints exposés par l'**API Gateway** (`http://localhost:8080/api/...`).

### 5.1 Architecture des composants et services
- **Composants Standalone :**
  - `NavbarComponent` : Barre de navigation réactive avec indicateur de statut des services.
  - `DashboardComponent` : Vue d'ensemble, KPIs (taux d'occupation, CA, alertes retards), graphiques de répartition et Top véhicules.
  - `VehiculeListComponent` : Catalogue des véhicules avec badges de statut, filtres dynamiques par carburant/boîte et recherche instantanée.
  - `VehiculeFormComponent` : Formulaire d'ajout d'un véhicule avec contrôles de validation réactifs.
  - `ClientListComponent` : Annuaire des clients avec mise en évidence des catégories (Standard, Premium, VIP) et alertes sur la validité du permis.
  - `ClientDetailComponent` : Fiche détaillée d'un conducteur avec son historique complet des locations et son statut d'éligibilité.
  - `LocationWizardComponent` : Assistant de réservation en 3 étapes (Sélection client + test éligibilité, sélection véhicule, simulation tarifaire temps réel avec remise fidélité).
  - `LocationListComponent` : Liste de toutes les locations avec filtres par statut (`EN_COURS`, `TERMINEE`, `ANNULEE`).
  - `LocationRetourComponent` : Modal/Page de clôture de location avec saisie du kilométrage de retour et calcul automatique des pénalités de retard.
- **Services TypeScript :**
  - `VehiculeService` -> `/api/vehicules`
  - `ClientService` -> `/api/clients`
  - `LocationService` -> `/api/locations`
  - `NotificationService` -> Gestion des toasts et notifications utilisateur.

---

## 6. CONCLUSION ET PERSPECTIVES

### 6.1 Bilan de la réalisation
L'ensemble des objectifs fixés par le Cahier des Charges a été intégralement atteint :
1. **Architecture microservices robuste et découplée :** Les 3 services métier (`vehicule`, `client`, `location`) fonctionnent de manière autonome et communiquent via OpenFeign.
2. **Infrastructure Spring Cloud complète :** Service Registry (Eureka), Config Server centralisé et API Gateway avec équilibrage de charge dynamique (`lb://`).
3. **Respect strict des contraintes techniques :** Aucune base de données externe n'a été utilisée ; toutes les structures de données exploitent la RAM (`ConcurrentHashMap`) avec thread-safety garantie.
4. **Observabilité :** Intégration complète de Zipkin pour l'analyse des temps de réponse et la traçabilité des requêtes distribuées.
5. **Bonus Frontend Angular (+4 points) :** Réalisation complète des 8 écrans demandés avec une interface ergonomique et réactive sous Bootstrap 5.

### 6.2 Perspectives d'évolution
- Mise en place d'un Circuit Breaker avec **Resilience4j** pour gérer les pannes en cascade avec des réponses de repli (*fallback*).
- Authentification et sécurisation via des jetons **JWT** et **Spring Security OAuth2**.
- Conteneurisation globale de tous les microservices et du frontend avec **Docker** et orchestration via **Kubernetes**.

---

## 7. ANNEXES & GUIDE D'EXÉCUTION

### 7.1 Prérequis
- Java Development Kit (JDK) 21 ou supérieur.
- Apache Maven 3.8+.
- Node.js 18+ et npm.
- Docker & Docker Compose (pour Zipkin).

### 7.2 Ordre de démarrage recommandé

#### 1. Démarrer Zipkin (Tracing)
```bash
cd driveeasy-backend
docker-compose up -d
```
Accessible sur : `http://localhost:9411`

#### 2. Démarrer le Service Registry (Eureka)
```bash
cd driveeasy-backend/service-registry
mvn spring-boot:run
```
Accessible sur : `http://localhost:8761`

#### 3. Démarrer le Config Server
```bash
cd driveeasy-backend/config-server
mvn spring-boot:run
```
Accessible sur : `http://localhost:8888`

#### 4. Démarrer les Microservices Métier (dans des terminaux séparés)
```bash
# Terminal 1 - Vehicule Service (Port 8081)
cd driveeasy-backend/vehicule-service
mvn spring-boot:run

# Terminal 2 - Client Service (Port 8082)
cd driveeasy-backend/client-service
mvn spring-boot:run

# Terminal 3 - Location Service (Port 8083)
cd driveeasy-backend/location-service
mvn spring-boot:run
```

#### 5. Démarrer l'API Gateway
```bash
cd driveeasy-backend/api-gateway
mvn spring-boot:run
```
Accessible sur : `http://localhost:8080`

#### 6. Démarrer le Frontend Angular
```bash
cd driveeasy-frontend
npm install
npm start
```
Accessible sur : `http://localhost:4200`
