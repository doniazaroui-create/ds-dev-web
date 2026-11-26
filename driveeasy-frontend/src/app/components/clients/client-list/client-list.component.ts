import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClientService } from '../../../services/client.service';
import { NotificationService } from '../../../services/notification.service';
import { Client } from '../../../models/client.model';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container-fluid px-4 py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 class="fw-bold mb-1">Gestion de la Clientèle</h2>
          <p class="text-muted mb-0">Consultez les fiches clients, vérifiez la validité des permis et le niveau de fidélité</p>
        </div>
        <button (click)="openAddModal()" class="btn btn-primary d-flex align-items-center gap-2">
          <i class="bi bi-person-plus-fill"></i> Nouveau Client
        </button>
      </div>

      <!-- Search Card -->
      <div class="card p-3 mb-4 shadow-sm">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-6">
            <div class="input-group">
              <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
              <input type="text" [(ngModel)]="searchQuery" (input)="onSearch()" class="form-control"
                     placeholder="Rechercher par Nom, Prénom, CIN ou Email...">
            </div>
          </div>
          <div class="col-12 col-md-6 text-md-end text-muted small">
            <span>Total : <strong>{{ clients.length }}</strong> client(s) enregistrés</span>
          </div>
        </div>
      </div>

      <!-- Table Card -->
      <div class="card shadow-sm overflow-hidden">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-3">Client</th>
                <th>CIN</th>
                <th>Contact</th>
                <th>Permis de Conduire</th>
                <th>Fidélité</th>
                <th>Éligibilité</th>
                <th class="text-end pe-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of paginatedClients">
                <!-- Nom & Prénom -->
                <td class="ps-3">
                  <div class="d-flex align-items-center gap-2">
                    <div class="avatar-circle bg-primary-subtle text-primary fw-bold">
                      {{ c.prenom[0] }}{{ c.nom[0] }}
                    </div>
                    <div>
                      <a [routerLink]="['/clients', c.id]" class="fw-bold text-decoration-none text-dark d-block">
                        {{ c.prenom }} {{ c.nom }}
                      </a>
                      <small class="text-muted">{{ c.dateNaissance }}</small>
                    </div>
                  </div>
                </td>

                <!-- CIN -->
                <td><code>{{ c.cin }}</code></td>

                <!-- Contact -->
                <td>
                  <div><i class="bi bi-envelope me-1 text-muted"></i>{{ c.email }}</div>
                  <small class="text-muted"><i class="bi bi-telephone me-1"></i>{{ c.telephone }}</small>
                </td>

                <!-- Permis & Alerte Expiration -->
                <td>
                  <div><i class="bi bi-card-heading me-1 text-muted"></i>{{ c.numeroPermis }}</div>
                  <div class="small mt-1">
                    <span *ngIf="isPermisExpired(c.dateExpirationPermis)" class="badge bg-danger">
                      <i class="bi bi-exclamation-triangle-fill me-1"></i> Expiré le {{ c.dateExpirationPermis }}
                    </span>
                    <span *ngIf="!isPermisExpired(c.dateExpirationPermis)" class="text-muted">
                      Exp. {{ c.dateExpirationPermis }}
                    </span>
                  </div>
                </td>

                <!-- Badge Catégorie -->
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-vip': c.categorieClient === 'VIP',
                    'badge-fidele': c.categorieClient === 'FIDELE',
                    'badge-standard': c.categorieClient === 'STANDARD'
                  }">
                    <i class="bi bi-star-fill me-1" *ngIf="c.categorieClient === 'VIP'"></i>
                    {{ c.categorieClient }}
                  </span>
                </td>

                <!-- Éligibilité -->
                <td>
                  <span *ngIf="!isPermisExpired(c.dateExpirationPermis)" class="badge bg-success-subtle text-success border">
                    <i class="bi bi-check-circle me-1"></i> Éligible
                  </span>
                  <span *ngIf="isPermisExpired(c.dateExpirationPermis)" class="badge bg-danger-subtle text-danger border">
                    <i class="bi bi-x-circle me-1"></i> Non Éligible
                  </span>
                </td>

                <!-- Actions -->
                <td class="text-end pe-3">
                  <div class="btn-group">
                    <a [routerLink]="['/clients', c.id]" class="btn btn-sm btn-outline-primary" title="Fiche détaillée">
                      <i class="bi bi-eye"></i>
                    </a>
                    <button (click)="deleteClient(c)" class="btn btn-sm btn-outline-danger" title="Supprimer">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngFor="let empty of (!paginatedClients.length ? [1] : [])">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-people fs-1 d-block mb-2"></i>
                  Aucun client trouvé
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div *ngIf="totalPages > 1" class="d-flex justify-content-between align-items-center p-3 border-top">
          <small class="text-muted">Page {{ currentPage }} sur {{ totalPages }}</small>
          <ul class="pagination pagination-sm mb-0">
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
        </div>
      </div>
    </div>
  `,
  styles: [`
    .avatar-circle {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
    }
  `]
})
export class ClientListComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  paginatedClients: Client[] = [];
  searchQuery = '';

  currentPage = 1;
  pageSize = 6;
  totalPages = 1;

  constructor(
    private clientService: ClientService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.clientService.getAll().subscribe({
      next: (data) => {
        this.clients = data;
        this.onSearch();
      },
      error: () => this.notification.error('Erreur', 'Impossible de charger les clients')
    });
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) {
      this.filteredClients = [...this.clients];
    } else {
      const q = this.searchQuery.toLowerCase().trim();
      this.filteredClients = this.clients.filter(c =>
        c.nom.toLowerCase().includes(q) ||
        c.prenom.toLowerCase().includes(q) ||
        c.cin.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    }
    this.totalPages = Math.ceil(this.filteredClients.length / this.pageSize) || 1;
    this.setPage(1);
  }

  setPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    const start = (page - 1) * this.pageSize;
    this.paginatedClients = this.filteredClients.slice(start, start + this.pageSize);
  }

  isPermisExpired(dateStr: string): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }

  openAddModal(): void {
    const nom = prompt('Nom du client :');
    if (!nom) return;
    const prenom = prompt('Prénom du client :');
    if (!prenom) return;
    const cin = prompt('CIN (8 chiffres) :');
    if (!cin) return;
    const email = prompt('Email :');
    if (!email) return;

    const newClient: Client = {
      nom,
      prenom,
      cin,
      email,
      telephone: '+216 98 000 000',
      adresse: 'Tunis, Tunisie',
      dateNaissance: '1998-05-15',
      numeroPermis: 'TN-' + Math.floor(10000 + Math.random() * 90000),
      dateExpirationPermis: '2030-12-31',
      categorieClient: 'STANDARD'
    };

    this.clientService.create(newClient).subscribe({
      next: () => {
        this.notification.success('Succès', 'Client ajouté avec succès');
        this.loadClients();
      },
      error: (err) => this.notification.error('Erreur', err?.error?.message || 'Erreur lors de la création')
    });
  }

  deleteClient(c: Client): void {
    if (!c.id) return;
    if (confirm(`Confirmez-vous la suppression du client ${c.prenom} ${c.nom} ?`)) {
      this.clientService.delete(c.id).subscribe({
        next: () => {
          this.notification.success('Succès', 'Client supprimé');
          this.loadClients();
        },
        error: (err) => this.notification.error('Erreur', err?.error?.message || 'Suppression refusée')
      });
    }
  }
}
