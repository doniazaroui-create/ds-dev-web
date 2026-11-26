import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LocationService } from '../../../services/location.service';
import { NotificationService } from '../../../services/notification.service';
import { LocationEnrichie } from '../../../models/location.model';

@Component({
  selector: 'app-location-retour',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container py-4" style="max-width: 800px;">
      <div class="card p-4 shadow-sm" *ngIf="enriched">
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <div>
            <h3 class="fw-bold mb-1"><i class="bi bi-box-arrow-in-down me-2 text-primary"></i>Retour de Véhicule</h3>
            <p class="text-muted mb-0">Dossier de location <strong>#{{ enriched.location.id }}</strong></p>
          </div>
          <a routerLink="/locations" class="btn btn-outline-secondary btn-sm">
            <i class="bi bi-arrow-left me-1"></i> Retour aux locations
          </a>
        </div>

        <!-- Summary Banner -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-md-6">
            <div class="p-3 bg-light rounded-3">
              <span class="text-muted small fw-semibold text-uppercase">Client</span>
              <h6 class="fw-bold mb-0 mt-1">{{ enriched.client?.prenom }} {{ enriched.client?.nom }}</h6>
              <small class="text-muted">CIN: {{ enriched.client?.cin }} | {{ enriched.client?.categorieClient }}</small>
            </div>
          </div>
          <div class="col-12 col-md-6">
            <div class="p-3 bg-light rounded-3">
              <span class="text-muted small fw-semibold text-uppercase">Véhicule</span>
              <h6 class="fw-bold mb-0 mt-1">{{ enriched.vehicule?.marque }} {{ enriched.vehicule?.modele }}</h6>
              <small class="text-muted">{{ enriched.vehicule?.immatriculation }} | Km départ: {{ enriched.location.kmDepart }} km</small>
            </div>
          </div>
        </div>

        <!-- Formulaire de Saisie -->
        <div *ngIf="enriched.location.statut === 'EN_COURS'">
          <h5 class="fw-bold mb-3">Enregistrement des données de clôture</h5>
          
          <div class="row g-3 mb-4">
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Date de retour effectif <span class="text-danger">*</span></label>
              <input type="date" [(ngModel)]="dateRetourEffectif" class="form-control" (change)="evaluerPenalite()">
              <small class="text-muted">Date prévue : {{ enriched.location.dateFinPrevue }}</small>
            </div>
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Kilométrage au compteur (km) <span class="text-danger">*</span></label>
              <input type="number" [(ngModel)]="kmRetour" class="form-control" [min]="enriched.location.kmDepart" placeholder="Ex: 25000">
              <small class="text-muted">Minimum requis : {{ enriched.location.kmDepart }} km</small>
            </div>
          </div>

          <!-- Alert Retard -->
          <div *ngIf="retardJours > 0" class="alert alert-warning mb-4">
            <div class="d-flex align-items-center gap-2 fw-bold">
              <i class="bi bi-clock-history fs-5"></i>
              <span>Retard constaté : {{ retardJours }} jour(s)</span>
            </div>
            <p class="mb-0 small mt-1">
              Pénalité calculée : {{ retardJours }} j × (1.5 × {{ enriched.location.prixJournalierApplique }} DT) =
              <strong>{{ estimatedPenalite | number:'1.2-2' }} DT</strong>
            </p>
          </div>

          <div class="d-flex justify-content-end gap-2 border-top pt-3">
            <button class="btn btn-success px-4" [disabled]="!isFormValid() || loading" (click)="validerRetour()">
              <span *ngIf="loading" class="spinner-border spinner-border-sm me-1"></span>
              <i class="bi bi-check2-circle me-1"></i> Clôturer et Générer la Facture
            </button>
          </div>
        </div>

        <!-- Récapitulatif Final Imprimable (si TERMINEE) -->
        <div *ngIf="enriched.location.statut === 'TERMINEE'" class="print-area">
          <div class="alert alert-success d-flex align-items-center gap-2">
            <i class="bi bi-check-circle-fill fs-5"></i>
            <span>Cette location est clôturée et réglée. Le véhicule est redevenu disponible.</span>
          </div>

          <div class="border rounded-3 p-4 bg-white mb-4 shadow-sm" id="facture">
            <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <div>
                <h4 class="fw-bold text-primary mb-0">DriveEasy — Reçu de Clôture</h4>
                <small class="text-muted">Facture de fin de location #{{ enriched.location.id }}</small>
              </div>
              <div class="text-end">
                <span class="badge bg-success fs-6">PAYÉ</span>
              </div>
            </div>

            <div class="row g-3 mb-3 small">
              <div class="col-6">
                <strong>Locataire :</strong> {{ enriched.client?.prenom }} {{ enriched.client?.nom }}<br>
                <strong>CIN :</strong> {{ enriched.client?.cin }}<br>
                <strong>Téléphone :</strong> {{ enriched.client?.telephone }}
              </div>
              <div class="col-6 text-end">
                <strong>Véhicule :</strong> {{ enriched.vehicule?.marque }} {{ enriched.vehicule?.modele }}<br>
                <strong>Immatriculation :</strong> {{ enriched.vehicule?.immatriculation }}<br>
                <strong>Distance parcourue :</strong> {{ (enriched.location.kmRetour || 0) - enriched.location.kmDepart }} km
              </div>
            </div>

            <table class="table table-bordered mb-3">
              <thead class="table-light">
                <tr>
                  <th>Désignation</th>
                  <th class="text-end">Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Forfait Location de base</td>
                  <td class="text-end">{{ (enriched.location.montantTotal - enriched.location.penalite) | number:'1.2-2' }} DT</td>
                </tr>
                <tr *ngIf="enriched.location.penalite > 0" class="text-danger">
                  <td>Pénalités de retard constatées</td>
                  <td class="text-end">+ {{ enriched.location.penalite | number:'1.2-2' }} DT</td>
                </tr>
                <tr class="table-light fs-5 fw-bold">
                  <td>Total Final TTC</td>
                  <td class="text-end text-primary">{{ enriched.location.montantTotal | number:'1.2-2' }} DT</td>
                </tr>
              </tbody>
            </table>

            <p class="text-muted small text-center mb-0">Merci de votre confiance et bonne route avec DriveEasy !</p>
          </div>

          <div class="d-flex justify-content-between">
            <a routerLink="/locations" class="btn btn-outline-secondary">
              <i class="bi bi-arrow-left me-1"></i> Liste des locations
            </a>
            <button (click)="imprimerFacture()" class="btn btn-primary d-flex align-items-center gap-2">
              <i class="bi bi-printer"></i> Imprimer le reçu final
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LocationRetourComponent implements OnInit {
  locationId!: number;
  enriched: LocationEnrichie | null = null;
  kmRetour: number | null = null;
  dateRetourEffectif = '';
  retardJours = 0;
  estimatedPenalite = 0;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private locationService: LocationService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.locationId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.locationId) {
      this.loadLocation();
    }
  }

  loadLocation(): void {
    this.locationService.getById(this.locationId).subscribe({
      next: (data) => {
        this.enriched = data;
        const todayStr = new Date().toISOString().split('T')[0];
        this.dateRetourEffectif = todayStr;
        if (data.location.kmDepart) {
          this.kmRetour = data.location.kmDepart + 150; // suggestion raisonnable
        }
        this.evaluerPenalite();
      },
      error: () => {
        this.notification.error('Erreur', 'Location introuvable');
        this.router.navigate(['/locations']);
      }
    });
  }

  evaluerPenalite(): void {
    if (!this.enriched?.location.dateFinPrevue || !this.dateRetourEffectif) return;
    const fin = new Date(this.enriched.location.dateFinPrevue);
    const retour = new Date(this.dateRetourEffectif);
    const diffTime = retour.getTime() - fin.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));

    if (diffDays > 0) {
      this.retardJours = diffDays;
      const prixJour = this.enriched.location.prixJournalierApplique;
      this.estimatedPenalite = diffDays * (1.5 * prixJour);
    } else {
      this.retardJours = 0;
      this.estimatedPenalite = 0;
    }
  }

  isFormValid(): boolean {
    if (!this.enriched || !this.kmRetour || !this.dateRetourEffectif) return false;
    return this.kmRetour >= this.enriched.location.kmDepart;
  }

  validerRetour(): void {
    if (!this.isFormValid() || !this.kmRetour) return;
    this.loading = true;

    this.locationService.retourner(this.locationId, {
      kmRetour: this.kmRetour,
      dateRetourEffectif: this.dateRetourEffectif
    }).subscribe({
      next: () => {
        this.loading = false;
        this.notification.success('Succès', 'Retour enregistré et véhicule remis en disponibilité');
        this.loadLocation();
      },
      error: (err) => {
        this.loading = false;
        this.notification.error('Erreur', err?.error?.message || 'Erreur lors du retour');
      }
    });
  }

  imprimerFacture(): void {
    window.print();
  }
}
