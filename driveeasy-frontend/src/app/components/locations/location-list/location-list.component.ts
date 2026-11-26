import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LocationService } from '../../../services/location.service';
import { NotificationService } from '../../../services/notification.service';
import { Location, StatutLocation } from '../../../models/location.model';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container-fluid px-4 py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 class="fw-bold mb-1">Gestion des Locations</h2>
          <p class="text-muted mb-0">Pilotez le cycle de vie complet des réservations, départs, retours et facturation</p>
        </div>
        <a routerLink="/locations/new" class="btn btn-primary d-flex align-items-center gap-2">
          <i class="bi bi-calendar-plus"></i> Nouvelle Réservation
        </a>
      </div>

      <!-- Filters Card -->
      <div class="card p-3 mb-4 shadow-sm">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-3">
            <label class="form-label small fw-semibold">Filtrer par statut</label>
            <select [(ngModel)]="filterStatut" (change)="loadLocations()" class="form-select">
              <option [ngValue]="null">Tous les statuts</option>
              <option value="RESERVEE">Réservée</option>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINEE">Terminée</option>
              <option value="ANNULEE">Annulée</option>
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small fw-semibold">Date début min</label>
            <input type="date" [(ngModel)]="filterDateDebut" (change)="loadLocations()" class="form-control">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small fw-semibold">Date fin max</label>
            <input type="date" [(ngModel)]="filterDateFin" (change)="loadLocations()" class="form-control">
          </div>
          <div class="col-12 col-md-3 text-end">
            <button (click)="resetFilters()" class="btn btn-outline-secondary w-100">
              <i class="bi bi-arrow-counterclockwise me-1"></i> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Table Card -->
      <div class="card shadow-sm overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-3">N° Dossier</th>
                <th>Client / Véhicule</th>
                <th>Période Prévue</th>
                <th>Km Départ / Retour</th>
                <th>Montant Total</th>
                <th>Statut</th>
                <th class="text-end pe-3">Actions Cycle de Vie</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let loc of locations">
                <!-- Réf -->
                <td class="ps-3">
                  <span class="badge bg-light text-dark border fs-6">#{{ loc.id }}</span>
                </td>

                <!-- Client / Véhicule IDs -->
                <td>
                  <div><i class="bi bi-person me-1 text-primary"></i>Client #{{ loc.clientId }}</div>
                  <small class="text-muted"><i class="bi bi-car-front me-1"></i>Véhicule #{{ loc.vehiculeId }}</small>
                </td>

                <!-- Période -->
                <td>
                  <div>Du <strong>{{ loc.dateDebut }}</strong></div>
                  <small class="text-muted">Au {{ loc.dateFinPrevue }}</small>
                </td>

                <!-- Kilométrage -->
                <td>
                  <div>Départ : {{ loc.kmDepart | number }} km</div>
                  <small *ngIf="loc.kmRetour" class="text-success">Retour : {{ loc.kmRetour | number }} km</small>
                  <small *ngIf="!loc.kmRetour" class="text-muted">Non retourné</small>
                </td>

                <!-- Montant & Pénalités -->
                <td>
                  <div class="fw-bold text-primary">{{ loc.montantTotal | number:'1.2-2' }} DT</div>
                  <small *ngIf="loc.penalite > 0" class="badge bg-danger-subtle text-danger border">
                    +{{ loc.penalite }} DT pénalité
                  </small>
                </td>

                <!-- Statut -->
                <td>
                  <span class="badge" [ngClass]="{
                    'bg-warning text-dark': loc.statut === 'RESERVEE',
                    'bg-primary': loc.statut === 'EN_COURS',
                    'bg-success': loc.statut === 'TERMINEE',
                    'bg-danger': loc.statut === 'ANNULEE'
                  }">
                    {{ loc.statut }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="text-end pe-3">
                  <div class="btn-group">
                    <!-- Action Départ si RESERVEE -->
                    <button *ngIf="loc.statut === 'RESERVEE'" (click)="demarrer(loc)" class="btn btn-sm btn-primary" title="Démarrer la location">
                      <i class="bi bi-play-fill me-1"></i> Départ
                    </button>

                    <!-- Action Retour si EN_COURS -->
                    <button *ngIf="loc.statut === 'EN_COURS'" (click)="naviguerRetour(loc)" class="btn btn-sm btn-success" title="Enregistrer le retour">
                      <i class="bi bi-check2-circle me-1"></i> Retour
                    </button>

                    <!-- Action Annuler si RESERVEE ou EN_COURS -->
                    <button *ngIf="loc.statut === 'RESERVEE' || loc.statut === 'EN_COURS'" (click)="annuler(loc)" class="btn btn-sm btn-outline-danger" title="Annuler">
                      <i class="bi bi-x-circle"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="!locations.length">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-calendar-x fs-1 d-block mb-2"></i>
                  Aucune location trouvée avec ces filtres
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class LocationListComponent implements OnInit {
  locations: Location[] = [];
  filterStatut: StatutLocation | null = null;
  filterDateDebut = '';
  filterDateFin = '';

  constructor(
    private locationService: LocationService,
    private notification: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadLocations();
  }

  loadLocations(): void {
    this.locationService.getAll(
      this.filterStatut || undefined,
      undefined,
      undefined,
      this.filterDateDebut || undefined,
      this.filterDateFin || undefined
    ).subscribe({
      next: (data) => this.locations = data,
      error: () => this.notification.error('Erreur', 'Impossible de charger les locations')
    });
  }

  resetFilters(): void {
    this.filterStatut = null;
    this.filterDateDebut = '';
    this.filterDateFin = '';
    this.loadLocations();
  }

  demarrer(loc: Location): void {
    if (!loc.id) return;
    if (confirm(`Confirmez-vous le départ du véhicule pour la location #${loc.id} ? Le statut passera à EN_COURS.`)) {
      this.locationService.demarrer(loc.id).subscribe({
        next: () => {
          this.notification.success('Succès', 'Location démarrée. Véhicule marqué comme LOUÉ.');
          this.loadLocations();
        },
        error: (err) => this.notification.error('Erreur', err?.error?.message || 'Erreur lors du départ')
      });
    }
  }

  naviguerRetour(loc: Location): void {
    this.router.navigate(['/locations', loc.id, 'retour']);
  }

  annuler(loc: Location): void {
    if (!loc.id) return;
    if (confirm(`Voulez-vous vraiment annuler la location #${loc.id} ?`)) {
      this.locationService.annuler(loc.id).subscribe({
        next: () => {
          this.notification.success('Succès', 'Location annulée.');
          this.loadLocations();
        },
        error: (err) => this.notification.error('Erreur', err?.error?.message || 'Erreur lors de l\'annulation')
      });
    }
  }
}
