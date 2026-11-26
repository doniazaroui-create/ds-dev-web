import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClientService } from '../../../services/client.service';
import { VehiculeService } from '../../../services/vehicule.service';
import { LocationService } from '../../../services/location.service';
import { NotificationService } from '../../../services/notification.service';
import { Client, EligibiliteResponse } from '../../../models/client.model';
import { Vehicule } from '../../../models/vehicule.model';
import { SimulationResponse } from '../../../models/location.model';

@Component({
  selector: 'app-location-wizard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4" style="max-width: 900px;">
      <!-- Wizard Navigation Header -->
      <div class="card p-4 mb-4 shadow-sm">
        <h3 class="fw-bold mb-3">Nouvelle Réservation de Véhicule</h3>
        
        <!-- Step Indicators -->
        <div class="d-flex justify-content-between align-items-center border-bottom pb-3">
          <div class="wizard-step" [class.active]="step === 1" [class.completed]="step > 1">
            <span class="badge rounded-circle p-2" [ngClass]="step >= 1 ? 'bg-primary' : 'bg-secondary'">1</span>
            <span>Client</span>
          </div>
          <i class="bi bi-chevron-right text-muted"></i>
          <div class="wizard-step" [class.active]="step === 2" [class.completed]="step > 2">
            <span class="badge rounded-circle p-2" [ngClass]="step >= 2 ? 'bg-primary' : 'bg-secondary'">2</span>
            <span>Période</span>
          </div>
          <i class="bi bi-chevron-right text-muted"></i>
          <div class="wizard-step" [class.active]="step === 3" [class.completed]="step > 3">
            <span class="badge rounded-circle p-2" [ngClass]="step >= 3 ? 'bg-primary' : 'bg-secondary'">3</span>
            <span>Véhicule</span>
          </div>
          <i class="bi bi-chevron-right text-muted"></i>
          <div class="wizard-step" [class.active]="step === 4" [class.completed]="step > 4">
            <span class="badge rounded-circle p-2" [ngClass]="step >= 4 ? 'bg-primary' : 'bg-secondary'">4</span>
            <span>Simulation</span>
          </div>
          <i class="bi bi-chevron-right text-muted"></i>
          <div class="wizard-step" [class.active]="step === 5">
            <span class="badge rounded-circle p-2" [ngClass]="step === 5 ? 'bg-success' : 'bg-secondary'">5</span>
            <span>Confirmation</span>
          </div>
        </div>
      </div>

      <!-- STEP 1: Sélection du Client -->
      <div class="card p-4 shadow-sm" *ngIf="step === 1">
        <h5 class="fw-bold mb-3"><i class="bi bi-person-check me-2"></i>Étape 1 : Choisir le client</h5>
        <p class="text-muted small">Sélectionnez un client existant pour vérifier automatiquement son éligibilité (âge et permis).</p>

        <div class="list-group mb-4">
          <button type="button" *ngFor="let c of clients" (click)="selectClient(c)"
                  class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3"
                  [class.active]="selectedClient?.id === c.id">
            <div>
              <div class="fw-bold">{{ c.prenom }} {{ c.nom }} (CIN: {{ c.cin }})</div>
              <small [class.text-white]="selectedClient?.id === c.id" class="text-muted">
                Permis: {{ c.numeroPermis }} | Exp: {{ c.dateExpirationPermis }}
              </small>
            </div>
            <span class="badge" [ngClass]="{
              'badge-vip': c.categorieClient === 'VIP',
              'badge-fidele': c.categorieClient === 'FIDELE',
              'badge-standard': c.categorieClient === 'STANDARD'
            }">
              {{ c.categorieClient }}
            </span>
          </button>
        </div>

        <!-- Eligibilite alert if selected -->
        <div *ngIf="selectedClient && eligibilite" class="alert mb-4" [ngClass]="eligibilite.eligible ? 'alert-success' : 'alert-danger'">
          <div class="d-flex align-items-center gap-2 fw-bold">
            <i class="bi" [ngClass]="eligibilite.eligible ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"></i>
            <span>{{ eligibilite.eligible ? 'Client Éligible' : 'Client Inéligible' }}</span>
          </div>
          <div class="small mt-1">{{ eligibilite.raison }}</div>
        </div>

        <div class="d-flex justify-content-between">
          <a routerLink="/locations" class="btn btn-outline-secondary">Annuler</a>
          <button class="btn btn-primary px-4" [disabled]="!selectedClient || !eligibilite?.eligible" (click)="goToStep(2)">
            Suivant : Période <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 2: Sélection de la Période -->
      <div class="card p-4 shadow-sm" *ngIf="step === 2">
        <h5 class="fw-bold mb-3"><i class="bi bi-calendar-range me-2"></i>Étape 2 : Définir la période de location</h5>
        <div class="row g-3 mb-4">
          <div class="col-12 col-md-6">
            <label class="form-label fw-semibold">Date de début</label>
            <input type="date" [(ngModel)]="dateDebut" class="form-control" (change)="onDateChange()">
          </div>
          <div class="col-12 col-md-6">
            <label class="form-label fw-semibold">Date de fin prévue</label>
            <input type="date" [(ngModel)]="dateFin" class="form-control" (change)="onDateChange()">
          </div>
        </div>

        <div class="alert alert-info py-2" *ngIf="dateDebut && dateFin">
          <i class="bi bi-info-circle me-1"></i> Durée estimée : <strong>{{ calcDuration() }} jour(s)</strong>
        </div>

        <div class="d-flex justify-content-between">
          <button class="btn btn-outline-secondary" (click)="goToStep(1)">
            <i class="bi bi-arrow-left me-1"></i> Précédent
          </button>
          <button class="btn btn-primary px-4" [disabled]="!isPeriodValid()" (click)="goToStep(3)">
            Suivant : Choisir Véhicule <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 3: Sélection du Véhicule Disponible -->
      <div class="card p-4 shadow-sm" *ngIf="step === 3">
        <h5 class="fw-bold mb-3"><i class="bi bi-truck-front me-2"></i>Étape 3 : Sélectionner un véhicule disponible</h5>
        <div class="row g-3 mb-4">
          <div *ngFor="let v of disponibles" class="col-12 col-md-6">
            <div class="card h-100 p-3 cursor-pointer"
                 [class.border-primary]="selectedVehicule?.id === v.id"
                 [class.bg-primary-subtle]="selectedVehicule?.id === v.id"
                 (click)="selectVehicule(v)">
              <div class="d-flex gap-3 align-items-center">
                <img [src]="v.imageUrl" class="rounded-3 object-fit-cover" width="90" height="70"
                     onerror="this.src='https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'">
                <div>
                  <h6 class="fw-bold mb-1">{{ v.marque }} {{ v.modele }}</h6>
                  <small class="text-muted d-block">{{ v.immatriculation }} | {{ v.carburant }}</small>
                  <span class="fw-bold text-primary">{{ v.prixJournalier }} DT</span> <small class="text-muted">/ jour</small>
                </div>
              </div>
            </div>
          </div>
          <div *ngIf="!disponibles.length" class="col-12 text-center py-4 text-muted">
            Aucun véhicule disponible pour cette période.
          </div>
        </div>

        <div class="d-flex justify-content-between">
          <button class="btn btn-outline-secondary" (click)="goToStep(2)">
            <i class="bi bi-arrow-left me-1"></i> Précédent
          </button>
          <button class="btn btn-primary px-4" [disabled]="!selectedVehicule" (click)="simulateAndGoStep(4)">
            Suivant : Simulation Prix <i class="bi bi-arrow-right ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 4: Simulation et Récapitulatif -->
      <div class="card p-4 shadow-sm" *ngIf="step === 4">
        <h5 class="fw-bold mb-3"><i class="bi bi-calculator me-2"></i>Étape 4 : Décomposition du Tarif</h5>
        
        <div class="bg-light p-4 rounded-3 mb-4" *ngIf="simulation">
          <div class="d-flex justify-content-between py-2 border-bottom">
            <span>Durée de location :</span>
            <strong>{{ simulation.nbJours }} jour(s)</strong>
          </div>
          <div class="d-flex justify-content-between py-2 border-bottom">
            <span>Prix journalier de base :</span>
            <span>{{ simulation.prixJournalier }} DT</span>
          </div>
          <div class="d-flex justify-content-between py-2 border-bottom">
            <span>Montant brut :</span>
            <span>{{ simulation.montantBase }} DT</span>
          </div>
          <div class="d-flex justify-content-between py-2 border-bottom text-success">
            <span>Remise fidélité (Catégorie {{ simulation.categorieClient }} : {{ (simulation.tauxRemise * 100) }}%) :</span>
            <strong>- {{ simulation.montantRemise }} DT</strong>
          </div>
          <div class="d-flex justify-content-between py-3 fs-4 fw-bold text-primary">
            <span>Total TTC à payer :</span>
            <span>{{ simulation.montantTotal }} DT</span>
          </div>
        </div>

        <div class="d-flex justify-content-between">
          <button class="btn btn-outline-secondary" (click)="goToStep(3)">
            <i class="bi bi-arrow-left me-1"></i> Précédent
          </button>
          <button class="btn btn-success px-4" [disabled]="submitting" (click)="confirmerLocation()">
            <span *ngIf="submitting" class="spinner-border spinner-border-sm me-1"></span>
            Confirmer la Réservation <i class="bi bi-check-lg ms-1"></i>
          </button>
        </div>
      </div>

      <!-- STEP 5: Confirmation Success -->
      <div class="card p-5 text-center shadow-sm" *ngIf="step === 5">
        <div class="display-3 text-success mb-3"><i class="bi bi-check-circle-fill"></i></div>
        <h3 class="fw-bold">Réservation confirmée avec succès !</h3>
        <p class="text-muted">La location a été enregistrée avec le statut <strong>RESERVEE</strong>.</p>
        <div class="d-flex justify-content-center gap-3 mt-4">
          <a routerLink="/locations" class="btn btn-primary px-4">Voir les locations</a>
          <button (click)="resetWizard()" class="btn btn-outline-secondary">Créer une autre réservation</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cursor-pointer { cursor: pointer; }
  `]
})
export class LocationWizardComponent implements OnInit {
  step = 1;
  clients: Client[] = [];
  selectedClient: Client | null = null;
  eligibilite: EligibiliteResponse | null = null;

  dateDebut = '';
  dateFin = '';

  disponibles: Vehicule[] = [];
  selectedVehicule: Vehicule | null = null;

  simulation: SimulationResponse | null = null;
  submitting = false;

  constructor(
    private clientService: ClientService,
    private vehiculeService: VehiculeService,
    private locationService: LocationService,
    private notification: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const today = new Date();
    const in3Days = new Date();
    in3Days.setDate(today.getDate() + 3);

    this.dateDebut = today.toISOString().split('T')[0];
    this.dateFin = in3Days.toISOString().split('T')[0];

    this.clientService.getAll().subscribe(data => this.clients = data);
  }

  selectClient(c: Client): void {
    this.selectedClient = c;
    if (c.id) {
      this.clientService.checkEligibilite(c.id).subscribe({
        next: (res) => this.eligibilite = res,
        error: () => this.notification.error('Erreur', 'Impossible de vérifier l\'éligibilité')
      });
    }
  }

  goToStep(s: number): void {
    this.step = s;
    if (s === 3) {
      this.loadDisponibles();
    }
  }

  onDateChange(): void {
    if (this.step >= 3) {
      this.loadDisponibles();
    }
  }

  calcDuration(): number {
    if (!this.dateDebut || !this.dateFin) return 1;
    const diff = (new Date(this.dateFin).getTime() - new Date(this.dateDebut).getTime()) / (1000 * 3600 * 24);
    return diff > 0 ? Math.round(diff) : 1;
  }

  isPeriodValid(): boolean {
    if (!this.dateDebut || !this.dateFin) return false;
    return new Date(this.dateFin) >= new Date(this.dateDebut);
  }

  loadDisponibles(): void {
    this.vehiculeService.getDisponibles(this.dateDebut, this.dateFin).subscribe({
      next: (data) => this.disponibles = data,
      error: () => this.notification.error('Erreur', 'Impossible de charger les véhicules disponibles')
    });
  }

  selectVehicule(v: Vehicule): void {
    this.selectedVehicule = v;
  }

  simulateAndGoStep(s: number): void {
    if (!this.selectedClient?.id || !this.selectedVehicule?.id) return;
    this.locationService.simulerPrix({
      clientId: this.selectedClient.id,
      vehiculeId: this.selectedVehicule.id,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFin
    }).subscribe({
      next: (res) => {
        this.simulation = res;
        this.step = s;
      },
      error: (err) => this.notification.error('Erreur', err?.error?.message || 'Erreur lors de la simulation')
    });
  }

  confirmerLocation(): void {
    if (!this.selectedClient?.id || !this.selectedVehicule?.id) return;
    this.submitting = true;
    this.locationService.create({
      clientId: this.selectedClient.id,
      vehiculeId: this.selectedVehicule.id,
      dateDebut: this.dateDebut,
      dateFinPrevue: this.dateFin
    }).subscribe({
      next: () => {
        this.submitting = false;
        this.step = 5;
        this.notification.success('Succès', 'Réservation validée');
      },
      error: (err) => {
        this.submitting = false;
        this.notification.error('Erreur', err?.error?.message || 'Erreur de réservation');
      }
    });
  }

  resetWizard(): void {
    this.step = 1;
    this.selectedClient = null;
    this.selectedVehicule = null;
    this.simulation = null;
  }
}
