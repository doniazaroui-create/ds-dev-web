import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VehiculeService } from '../../../services/vehicule.service';
import { NotificationService } from '../../../services/notification.service';
import { Carburant, StatutVehicule, Vehicule } from '../../../models/vehicule.model';

@Component({
  selector: 'app-vehicule-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container-fluid px-4 py-4">
      <!-- Title & Action -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 class="fw-bold mb-1">Catalogue du Parc Automobile</h2>
          <p class="text-muted mb-0">Consultez, filtrez et gérez l'ensemble des véhicules de la flotte DriveEasy</p>
        </div>
        <a routerLink="/vehicules/new" class="btn btn-primary d-flex align-items-center gap-2">
          <i class="bi bi-plus-lg"></i> Ajouter un Véhicule
        </a>
      </div>

      <!-- Filters Row -->
      <div class="card p-3 mb-4 shadow-sm">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-3">
            <label class="form-label small fw-semibold">Recherche (Marque / Modèle)</label>
            <div class="input-group">
              <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
              <input type="text" [(ngModel)]="searchMarque" (input)="applyFilters()" class="form-control" placeholder="Ex: Peugeot, Tesla...">
            </div>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small fw-semibold">Carburant</label>
            <select [(ngModel)]="filterCarburant" (change)="applyFilters()" class="form-select">
              <option [ngValue]="null">Tous</option>
              <option value="ESSENCE">Essence</option>
              <option value="DIESEL">Diesel</option>
              <option value="HYBRIDE">Hybride</option>
              <option value="ELECTRIQUE">Électrique</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small fw-semibold">Statut</label>
            <select [(ngModel)]="filterStatut" (change)="applyFilters()" class="form-select">
              <option [ngValue]="null">Tous</option>
              <option value="DISPONIBLE">Disponible</option>
              <option value="LOUE">Loué</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small fw-semibold">Prix Max / jour : <strong>{{ filterPrixMax ? filterPrixMax + ' DT' : 'Illimité' }}</strong></label>
            <input type="range" class="form-range" min="50" max="300" step="10" [(ngModel)]="filterPrixMax" (input)="applyFilters()">
          </div>
          <div class="col-6 col-md-2 text-end">
            <button (click)="resetFilters()" class="btn btn-outline-secondary w-100">
              <i class="bi bi-arrow-counterclockwise me-1"></i> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Vehicles Grid -->
      <div class="row g-4">
        <div *ngFor="let v of paginatedVehicules" class="col-12 col-sm-6 col-lg-4 col-xl-3">
          <div class="card h-100 overflow-hidden d-flex flex-column">
            <!-- Image & Badges -->
            <div class="position-relative bg-light" style="height: 180px;">
              <img [src]="v.imageUrl" [alt]="v.marque + ' ' + v.modele" class="w-100 h-100 object-fit-cover"
                   onerror="this.src='https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'">
              <span class="position-absolute top-0 start-0 m-2 badge"
                    [ngClass]="{
                      'status-badge-disponible': v.statut === 'DISPONIBLE',
                      'status-badge-loue': v.statut === 'LOUE',
                      'status-badge-maintenance': v.statut === 'MAINTENANCE'
                    }">
                {{ v.statut }}
              </span>
              <span class="position-absolute bottom-0 end-0 m-2 badge bg-dark bg-opacity-75 text-white">
                {{ v.carburant }}
              </span>
            </div>

            <!-- Content -->
            <div class="card-body p-3 d-flex flex-column justify-content-between flex-grow-1">
              <div>
                <div class="d-flex justify-content-between align-items-start mb-1">
                  <h5 class="fw-bold mb-0 text-truncate">{{ v.marque }} {{ v.modele }}</h5>
                  <span class="badge bg-secondary-subtle text-secondary">{{ v.annee }}</span>
                </div>
                <p class="text-muted small mb-2"><i class="bi bi-upc-scan me-1"></i>{{ v.immatriculation }}</p>

                <div class="row g-2 text-muted small mb-3">
                  <div class="col-6"><i class="bi bi-gear-fill me-1"></i>{{ v.boite }}</div>
                  <div class="col-6"><i class="bi bi-people-fill me-1"></i>{{ v.nbPlaces }} places</div>
                  <div class="col-6"><i class="bi bi-speedometer2 me-1"></i>{{ v.kilometrage | number }} km</div>
                  <div class="col-6"><i class="bi bi-palette-fill me-1"></i>{{ v.couleur }}</div>
                </div>
              </div>

              <!-- Price & Actions -->
              <div class="border-top pt-2 d-flex justify-content-between align-items-center">
                <div>
                  <span class="fs-4 fw-bold text-primary">{{ v.prixJournalier }}</span>
                  <span class="text-muted small"> DT/j</span>
                </div>
                <div class="btn-group">
                  <a [routerLink]="['/vehicules', v.id, 'edit']" class="btn btn-sm btn-outline-secondary" title="Modifier">
                    <i class="bi bi-pencil"></i>
                  </a>
                  <button (click)="deleteVehicule(v)" class="btn btn-sm btn-outline-danger" [disabled]="v.statut === 'LOUE'" title="Supprimer">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="!filteredVehicules.length" class="col-12 text-center py-5">
          <i class="bi bi-car-front fs-1 text-muted"></i>
          <h5 class="mt-2 text-muted">Aucun véhicule ne correspond à vos critères</h5>
        </div>
      </div>

      <!-- Pagination -->
      <div *ngIf="totalPages > 1" class="d-flex justify-content-center mt-4">
        <nav>
          <ul class="pagination">
            <li class="page-item" [class.disabled]="currentPage === 1">
              <button class="page-link" (click)="setPage(currentPage - 1)">Précédent</button>
            </li>
            <li *ngFor="let page of [].constructor(totalPages); let idx = index" class="page-item" [class.active]="currentPage === idx + 1">
              <button class="page-link" (click)="setPage(idx + 1)">{{ idx + 1 }}</button>
            </li>
            <li class="page-item" [class.disabled]="currentPage === totalPages">
              <button class="page-link" (click)="setPage(currentPage + 1)">Suivant</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  `
})
export class VehiculeListComponent implements OnInit {
  vehicules: Vehicule[] = [];
  filteredVehicules: Vehicule[] = [];
  paginatedVehicules: Vehicule[] = [];

  searchMarque = '';
  filterCarburant: Carburant | null = null;
  filterStatut: StatutVehicule | null = null;
  filterPrixMax: number | null = null;

  currentPage = 1;
  pageSize = 8;
  totalPages = 1;

  constructor(
    private vehiculeService: VehiculeService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadVehicules();
  }

  loadVehicules(): void {
    this.vehiculeService.getAll().subscribe({
      next: (data) => {
        this.vehicules = data;
        this.applyFilters();
      },
      error: (err) => this.notification.error('Erreur', 'Impossible de charger les véhicules')
    });
  }

  applyFilters(): void {
    this.filteredVehicules = this.vehicules.filter(v => {
      const matchMarque = !this.searchMarque ||
        v.marque.toLowerCase().includes(this.searchMarque.toLowerCase()) ||
        v.modele.toLowerCase().includes(this.searchMarque.toLowerCase()) ||
        v.immatriculation.toLowerCase().includes(this.searchMarque.toLowerCase());
      const matchCarburant = !this.filterCarburant || v.carburant === this.filterCarburant;
      const matchStatut = !this.filterStatut || v.statut === this.filterStatut;
      const matchPrix = !this.filterPrixMax || v.prixJournalier <= this.filterPrixMax;
      return matchMarque && matchCarburant && matchStatut && matchPrix;
    });

    this.totalPages = Math.ceil(this.filteredVehicules.length / this.pageSize) || 1;
    this.setPage(1);
  }

  setPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    this.paginatedVehicules = this.filteredVehicules.slice(start, start + this.pageSize);
  }

  resetFilters(): void {
    this.searchMarque = '';
    this.filterCarburant = null;
    this.filterStatut = null;
    this.filterPrixMax = null;
    this.applyFilters();
  }

  deleteVehicule(v: Vehicule): void {
    if (!v.id) return;
    if (confirm(`Confirmez-vous la suppression du véhicule ${v.marque} ${v.modele} (${v.immatriculation}) ?`)) {
      this.vehiculeService.delete(v.id).subscribe({
        next: () => {
          this.notification.success('Succès', 'Véhicule supprimé avec succès');
          this.loadVehicules();
        },
        error: (err) => this.notification.error('Erreur', err?.error?.message || 'Suppression refusée')
      });
    }
  }
}
