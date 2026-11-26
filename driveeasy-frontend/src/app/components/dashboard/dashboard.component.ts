import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LocationService } from '../../services/location.service';
import { VehiculeService } from '../../services/vehicule.service';
import { Statistiques } from '../../models/stats.model';
import { Vehicule } from '../../models/vehicule.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid px-4 py-4">
      <!-- Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="fw-bold mb-1">Tableau de bord général</h2>
          <p class="text-muted mb-0">Indicateurs de performance, état de la flotte et suivi des locations en temps réel</p>
        </div>
        <div class="d-flex gap-2">
          <a routerLink="/locations/new" class="btn btn-primary d-flex align-items-center gap-2">
            <i class="bi bi-calendar-plus"></i> Nouvelle Réservation
          </a>
          <button (click)="loadData()" class="btn btn-outline-secondary" title="Rafraîchir">
            <i class="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>

      <!-- KPI Cards Row -->
      <div class="row g-3 mb-4">
        <!-- Chiffre d'Affaires du Mois -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 p-3 border-start border-4 border-primary">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted small fw-semibold text-uppercase">CA du Mois</span>
                <h3 class="fw-bold my-1 text-primary">{{ stats?.chiffreAffairesMoisCourant | number:'1.2-2' }} <small class="fs-6">DT</small></h3>
                <span class="text-muted small">Total cumulé : <strong>{{ stats?.chiffreAffairesTotal | number:'1.2-2' }} DT</strong></span>
              </div>
              <div class="p-3 bg-primary-subtle text-primary rounded-4 fs-3">
                <i class="bi bi-cash-stack"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Taux d'Occupation -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 p-3 border-start border-4 border-success">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted small fw-semibold text-uppercase">Taux d'Occupation</span>
                <h3 class="fw-bold my-1 text-success">{{ stats?.tauxOccupation }} %</h3>
                <span class="text-muted small"><strong>{{ stats?.locationsEnCours }}</strong> véhicule(s) en circulation</span>
              </div>
              <div class="p-3 bg-success-subtle text-success rounded-4 fs-3">
                <i class="bi bi-pie-chart-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Flotte Disponible -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 p-3 border-start border-4 border-info">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted small fw-semibold text-uppercase">Véhicules Disponibles</span>
                <h3 class="fw-bold my-1 text-info">{{ vehiculesDispoCount }}</h3>
                <span class="text-muted small">Sur un total de <strong>{{ totalVehicules }}</strong> véhicules</span>
              </div>
              <div class="p-3 bg-info-subtle text-info rounded-4 fs-3">
                <i class="bi bi-car-front"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- En Maintenance -->
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 p-3 border-start border-4 border-warning">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="text-muted small fw-semibold text-uppercase">En Maintenance</span>
                <h3 class="fw-bold my-1 text-warning">{{ vehiculesMaintCount }}</h3>
                <span class="text-muted small">Immobilisation temporaire</span>
              </div>
              <div class="p-3 bg-warning-subtle text-warning rounded-4 fs-3">
                <i class="bi bi-tools"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Visual Section (Visual Graphs & Top Cars) -->
      <div class="row g-4 mb-4">
        <!-- Visual Bar Chart: Répartition des Statuts de Locations -->
        <div class="col-12 col-lg-7">
          <div class="card h-100 p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0">Répartition des locations par statut</h5>
              <span class="badge bg-secondary">Total: {{ stats?.totalLocations }}</span>
            </div>
            
            <div class="my-3">
              <!-- En Cours -->
              <div class="mb-3">
                <div class="d-flex justify-content-between small fw-semibold mb-1">
                  <span><i class="bi bi-circle-fill text-primary me-1"></i> Locations en cours</span>
                  <span>{{ stats?.locationsEnCours }} ({{ getPercent(stats?.locationsEnCours) }}%)</span>
                </div>
                <div class="progress" style="height: 10px;">
                  <div class="progress-bar bg-primary" [style.width.%]="getPercent(stats?.locationsEnCours)"></div>
                </div>
              </div>

              <!-- Réservées -->
              <div class="mb-3">
                <div class="d-flex justify-content-between small fw-semibold mb-1">
                  <span><i class="bi bi-circle-fill text-info me-1"></i> Réservations à venir</span>
                  <span>{{ stats?.locationsReservees }} ({{ getPercent(stats?.locationsReservees) }}%)</span>
                </div>
                <div class="progress" style="height: 10px;">
                  <div class="progress-bar bg-info" [style.width.%]="getPercent(stats?.locationsReservees)"></div>
                </div>
              </div>

              <!-- Terminées -->
              <div class="mb-3">
                <div class="d-flex justify-content-between small fw-semibold mb-1">
                  <span><i class="bi bi-circle-fill text-success me-1"></i> Locations terminées</span>
                  <span>{{ stats?.locationsTerminees }} ({{ getPercent(stats?.locationsTerminees) }}%)</span>
                </div>
                <div class="progress" style="height: 10px;">
                  <div class="progress-bar bg-success" [style.width.%]="getPercent(stats?.locationsTerminees)"></div>
                </div>
              </div>

              <!-- Annulées -->
              <div class="mb-3">
                <div class="d-flex justify-content-between small fw-semibold mb-1">
                  <span><i class="bi bi-circle-fill text-danger me-1"></i> Réservations annulées</span>
                  <span>{{ stats?.locationsAnnulees }} ({{ getPercent(stats?.locationsAnnulees) }}%)</span>
                </div>
                <div class="progress" style="height: 10px;">
                  <div class="progress-bar bg-danger" [style.width.%]="getPercent(stats?.locationsAnnulees)"></div>
                </div>
              </div>
            </div>

            <!-- Quick Links -->
            <div class="pt-3 border-top d-flex gap-2">
              <a routerLink="/locations" class="btn btn-sm btn-outline-primary">Voir toutes les locations</a>
              <a routerLink="/vehicules" class="btn btn-sm btn-outline-secondary">Gérer la flotte</a>
            </div>
          </div>
        </div>

        <!-- Top Véhicules les plus loués -->
        <div class="col-12 col-lg-5">
          <div class="card h-100 p-4">
            <h5 class="fw-bold mb-3">Véhicules les plus populaires</h5>
            <div class="list-group list-group-flush">
              <div *ngFor="let top of stats?.topVehicules; let i = index" class="list-group-item d-flex justify-content-between align-items-center px-0 py-2">
                <div class="d-flex align-items-center gap-3">
                  <span class="badge rounded-pill bg-primary fs-6">{{ i + 1 }}</span>
                  <div>
                    <h6 class="mb-0 fw-bold">{{ top.marque }} {{ top.modele }}</h6>
                    <small class="text-muted">{{ top.immatriculation }}</small>
                  </div>
                </div>
                <span class="badge bg-primary-subtle text-primary border px-3 py-2 fw-semibold">
                  {{ top.nombreLocations }} location(s)
                </span>
              </div>
              <div *ngIf="!stats?.topVehicules?.length" class="text-muted text-center py-4">
                Aucune donnée de location disponible.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  stats: Statistiques | null = null;
  totalVehicules = 0;
  vehiculesDispoCount = 0;
  vehiculesMaintCount = 0;

  constructor(
    private locationService: LocationService,
    private vehiculeService: VehiculeService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.locationService.getStatistiques().subscribe({
      next: (data) => this.stats = data,
      error: (err) => console.error('Erreur stats:', err)
    });

    this.vehiculeService.getAll().subscribe({
      next: (vehicules: Vehicule[]) => {
        this.totalVehicules = vehicules.length;
        this.vehiculesDispoCount = vehicules.filter(v => v.statut === 'DISPONIBLE').length;
        this.vehiculesMaintCount = vehicules.filter(v => v.statut === 'MAINTENANCE').length;
      },
      error: (err) => console.error('Erreur vehicules:', err)
    });
  }

  getPercent(val?: number): number {
    if (!val || !this.stats?.totalLocations) return 0;
    return Math.round((val / this.stats.totalLocations) * 100);
  }
}
