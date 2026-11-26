import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClientService } from '../../../services/client.service';
import { LocationService } from '../../../services/location.service';
import { Client, EligibiliteResponse } from '../../../models/client.model';
import { Location } from '../../../models/location.model';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container py-4" *ngIf="client">
      <!-- Back button -->
      <div class="mb-3">
        <a routerLink="/clients" class="btn btn-outline-secondary btn-sm">
          <i class="bi bi-arrow-left me-1"></i> Retour à la liste
        </a>
      </div>

      <div class="row g-4">
        <!-- Client Profile Card -->
        <div class="col-12 col-lg-4">
          <div class="card p-4 text-center shadow-sm">
            <div class="avatar-large mx-auto mb-3 bg-primary text-white fs-1 fw-bold">
              {{ client.prenom[0] }}{{ client.nom[0] }}
            </div>
            <h4 class="fw-bold mb-1">{{ client.prenom }} {{ client.nom }}</h4>
            <p class="text-muted small mb-3">Client inscrit depuis le {{ client.dateInscription }}</p>

            <div class="mb-3">
              <span class="badge fs-6 px-3 py-2" [ngClass]="{
                'badge-vip': client.categorieClient === 'VIP',
                'badge-fidele': client.categorieClient === 'FIDELE',
                'badge-standard': client.categorieClient === 'STANDARD'
              }">
                <i class="bi bi-star-fill me-1" *ngIf="client.categorieClient === 'VIP'"></i>
                Catégorie {{ client.categorieClient }}
              </span>
            </div>

            <!-- Eligibilite Box -->
            <div class="p-3 rounded-3 text-start mb-3" [ngClass]="eligibilite?.eligible ? 'bg-success-subtle border border-success' : 'bg-danger-subtle border border-danger'">
              <div class="d-flex align-items-center gap-2 fw-bold" [ngClass]="eligibilite?.eligible ? 'text-success' : 'text-danger'">
                <i class="bi" [ngClass]="eligibilite?.eligible ? 'bi-check-circle-fill' : 'bi-x-circle-fill'"></i>
                <span>{{ eligibilite?.eligible ? 'Éligible à la location' : 'Non éligible' }}</span>
              </div>
              <small class="text-muted d-block mt-1">{{ eligibilite?.raison }}</small>
            </div>

            <div class="text-start border-top pt-3 small">
              <div class="mb-2"><strong>CIN :</strong> <code>{{ client.cin }}</code></div>
              <div class="mb-2"><strong>Date de naissance :</strong> {{ client.dateNaissance }} ({{ eligibilite?.age }} ans)</div>
              <div class="mb-2"><strong>Email :</strong> {{ client.email }}</div>
              <div class="mb-2"><strong>Téléphone :</strong> {{ client.telephone }}</div>
              <div class="mb-2"><strong>Adresse :</strong> {{ client.adresse }}</div>
              <div class="mb-2"><strong>N° Permis :</strong> {{ client.numeroPermis }}</div>
              <div><strong>Expiration Permis :</strong> {{ client.dateExpirationPermis }}</div>
            </div>
          </div>
        </div>

        <!-- Rental History -->
        <div class="col-12 col-lg-8">
          <div class="card p-4 shadow-sm h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0"><i class="bi bi-clock-history me-2"></i>Historique des Locations</h5>
              <span class="badge bg-secondary">{{ locations.length }} location(s)</span>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Réf</th>
                    <th>Période</th>
                    <th>Montant Total</th>
                    <th>Pénalités</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let loc of locations">
                    <td><strong>#{{ loc.id }}</strong></td>
                    <td>
                      <div>Du {{ loc.dateDebut }}</div>
                      <small class="text-muted">Au {{ loc.dateFinPrevue }}</small>
                    </td>
                    <td><strong class="text-primary">{{ loc.montantTotal | number:'1.2-2' }} DT</strong></td>
                    <td>
                      <span *ngIf="loc.penalite > 0" class="badge bg-danger">{{ loc.penalite }} DT</span>
                      <span *ngIf="loc.penalite <= 0" class="text-muted">0 DT</span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="{
                        'bg-success': loc.statut === 'TERMINEE',
                        'bg-primary': loc.statut === 'EN_COURS',
                        'bg-warning text-dark': loc.statut === 'RESERVEE',
                        'bg-danger': loc.statut === 'ANNULEE'
                      }">
                        {{ loc.statut }}
                      </span>
                    </td>
                  </tr>
                  <tr *ngIf="!locations.length">
                    <td colspan="5" class="text-center py-4 text-muted">
                      Aucune location enregistrée pour ce client.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .avatar-large {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class ClientDetailComponent implements OnInit {
  client: Client | null = null;
  eligibilite: EligibiliteResponse | null = null;
  locations: Location[] = [];

  constructor(
    private route: ActivatedRoute,
    private clientService: ClientService,
    private locationService: LocationService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.clientService.getById(id).subscribe(c => this.client = c);
      this.clientService.checkEligibilite(id).subscribe(e => this.eligibilite = e);
      this.locationService.getAll(undefined, id).subscribe(l => this.locations = l);
    }
  }
}
