# 🌐 DriveEasy Frontend — Application Web Angular Standalone (Bonus +4)

> **Projet Universitaire SESAME** — Licence Informatique et Multimédia (LIM3 B/C)  
> **Module :** Développement d'applications web et multimédia (J2EE, .Net..)  
> **Enseignant :** Karim Ben Romdhane  

---

## 📌 1. Présentation du Frontend
L'application **DriveEasy Frontend** est une interface web réactive, moderne et intuitive conçue pour les agents d'agence de location de voitures.
Elle est développée avec **Angular (composants standalone)** et communique **exclusivement via l'API Gateway Spring Cloud (port 8080)** sans jamais contacter directement les microservices métier sous-jacents, conformément aux exigences du cahier des charges.

---

## 🏗️ 2. Architecture des Dossiers

```
driveeasy-frontend/
├── package.json               # Dépendances Angular & scripts npm
├── angular.json               # Configuration du build & dev-server
├── tsconfig.json              # Configuration TypeScript moderne
└── src/
    ├── index.html             # Point d'entrée avec Bootstrap 5 & Icons
    ├── styles.css             # Variables CSS et charte graphique DriveEasy
    ├── main.ts                # Bootstrap de l'application standalone
    └── app/
        ├── app.config.ts      # Configuration HTTP, Router, Animations
        ├── app.routes.ts      # Routage complet (/dashboard, /vehicules, /clients, /locations...)
        ├── app.component.ts   # Composant racine avec barre de notification toast
        ├── models/            # Interfaces TypeScript (Vehicule, Client, Location, Statistiques)
        ├── services/          # Services HTTP vers Gateway (VehiculeService, ClientService, LocationService)
        └── components/
            ├── navbar/        # Barre de navigation responsive avec statuts
            ├── dashboard/     # Indicateurs clés, graphiques de répartition et top véhicules
            ├── vehicules/     # Catalogue en grille avec filtres, et formulaire d'ajout/édition
            ├── clients/       # Tableau de gestion avec alertes permis expiré, et fiche client détaillée
            └── locations/     # Liste avec actions de cycle de vie, wizard en 5 étapes, retour avec pénalités
```

---

## 🖥️ 3. Liste des Écrans et Routes Réalisées

| Route | Composant | Description & Fonctionnalités |
| :--- | :--- | :--- |
| `/dashboard` | `DashboardComponent` | **Tableau de bord :** CA du mois, taux d'occupation en direct, véhicules disponibles/maintenance, barres de répartition par statut et Top véhicules les plus demandés. |
| `/vehicules` | `VehiculeListComponent` | **Catalogue :** Grille de cartes visuelles avec photos réelles, filtres multi-critères (carburant, prix max, statut), recherche temps réel et pagination. |
| `/vehicules/new` & `/:id/edit` | `VehiculeFormComponent` | **Formulaire Réactif :** Validations complètes (année ≤ 2026, tarif > 0, immatriculation unique), sélection du statut et prévisualisation. |
| `/clients` | `ClientListComponent` | **Clients :** Tableau interactif, recherche multi-champs (Nom, CIN, Email), badges de fidélité (`STANDARD`, `FIDELE`, `VIP`), alerte rouge immédiate pour permis expiré. |
| `/clients/:id` | `ClientDetailComponent` | **Fiche Client :** Profil complet, vérification d'éligibilité (âge ≥ 21 ans, permis valide) et historique complet des locations du client. |
| `/locations/new` | `LocationWizardComponent` | **Assistant en 5 étapes :** Sélection client ➔ Définition période ➔ Choix du véhicule disponible ➔ Simulation tarifaire avec remise fidélité ➔ Confirmation. |
| `/locations` | `LocationListComponent` | **Gestion des locations :** Liste filtrable par statut et période, boutons d'action du cycle de vie (`Départ` ➔ statut `EN_COURS`, `Retour`, `Annulation`). |
| `/locations/:id/retour` | `LocationRetourComponent` | **Clôture & Facture :** Saisie du kilométrage de retour, calcul automatique des pénalités de retard (1.5× tarif journalier), et reçu imprimable. |

---

## 🚀 4. Guide d'Installation et de Démarrage

### Prérequis
- **Node.js 18+** ou supérieur
- **npm** (inclus avec Node.js) ou **Angular CLI** (`npm install -g @angular/cli`)

### Démarrage Rapide
Dans le répertoire `driveeasy-frontend` :
```bash
# 1. Installation des dépendances
npm install

# 2. Lancement du serveur de développement
npm start
```

L'application s'ouvre automatiquement sur :  
👉 **`http://localhost:4200`**

---

## 🔒 5. Sécurité et Communication Gateway
Toutes les requêtes HTTP envoyées par les services Angular pointent vers l'API Gateway :  
- `http://localhost:8080/api/vehicules`
- `http://localhost:8080/api/clients`
- `http://localhost:8080/api/locations`

L'API Gateway gère le CORS pour `http://localhost:4200`, propage le traçage Zipkin et effectue l'équilibrage de charge dynamique via Eureka.
