import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VehiculeService } from '../../../services/vehicule.service';
import { NotificationService } from '../../../services/notification.service';
import { Vehicule } from '../../../models/vehicule.model';

@Component({
  selector: 'app-vehicule-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-4" style="max-width: 850px;">
      <div class="card p-4 shadow-sm">
        <div class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <div>
            <h3 class="fw-bold mb-1">{{ isEditMode ? 'Modifier le véhicule' : 'Ajouter un nouveau véhicule' }}</h3>
            <p class="text-muted mb-0">Renseignez les caractéristiques techniques et administratives du véhicule</p>
          </div>
          <a routerLink="/vehicules" class="btn btn-outline-secondary">
            <i class="bi bi-arrow-left me-1"></i> Retour catalogue
          </a>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="row g-3">
            <!-- Immatriculation -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Immatriculation <span class="text-danger">*</span></label>
              <input type="text" formControlName="immatriculation" class="form-control" placeholder="Ex: 240-TN-1024"
                     [class.is-invalid]="f['immatriculation'].touched && f['immatriculation'].invalid">
              <div class="invalid-feedback">L'immatriculation est obligatoire.</div>
            </div>

            <!-- Marque -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Marque <span class="text-danger">*</span></label>
              <input type="text" formControlName="marque" class="form-control" placeholder="Ex: Peugeot, Renault..."
                     [class.is-invalid]="f['marque'].touched && f['marque'].invalid">
              <div class="invalid-feedback">La marque est obligatoire.</div>
            </div>

            <!-- Modèle -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Modèle <span class="text-danger">*</span></label>
              <input type="text" formControlName="modele" class="form-control" placeholder="Ex: 208, Clio 5..."
                     [class.is-invalid]="f['modele'].touched && f['modele'].invalid">
              <div class="invalid-feedback">Le modèle est obligatoire.</div>
            </div>

            <!-- Année -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Année de mise en circulation <span class="text-danger">*</span></label>
              <input type="number" formControlName="annee" class="form-control" placeholder="2023" min="1990" max="2026"
                     [class.is-invalid]="f['annee'].touched && f['annee'].invalid">
              <div class="invalid-feedback">L'année doit être comprise entre 1990 et 2026.</div>
            </div>

            <!-- Carburant -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Carburant <span class="text-danger">*</span></label>
              <select formControlName="carburant" class="form-select">
                <option value="ESSENCE">Essence</option>
                <option value="DIESEL">Diesel</option>
                <option value="HYBRIDE">Hybride</option>
                <option value="ELECTRIQUE">Électrique</option>
              </select>
            </div>

            <!-- Boîte de Vitesse -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Boîte de vitesse <span class="text-danger">*</span></label>
              <select formControlName="boite" class="form-select">
                <option value="MANUELLE">Manuelle</option>
                <option value="AUTOMATIQUE">Automatique</option>
              </select>
            </div>

            <!-- Statut -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Statut initial <span class="text-danger">*</span></label>
              <select formControlName="statut" class="form-select">
                <option value="DISPONIBLE">Disponible</option>
                <option value="LOUE">Loué</option>
                <option value="MAINTENANCE">En Maintenance</option>
              </select>
            </div>

            <!-- Nombre de Places -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Nombre de places <span class="text-danger">*</span></label>
              <input type="number" formControlName="nbPlaces" class="form-control" min="1" max="9"
                     [class.is-invalid]="f['nbPlaces'].touched && f['nbPlaces'].invalid">
            </div>

            <!-- Kilométrage -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Kilométrage actuel (km) <span class="text-danger">*</span></label>
              <input type="number" formControlName="kilometrage" class="form-control" min="0"
                     [class.is-invalid]="f['kilometrage'].touched && f['kilometrage'].invalid">
            </div>

            <!-- Prix Journalier -->
            <div class="col-12 col-md-4">
              <label class="form-label fw-semibold">Prix journalier (DT) <span class="text-danger">*</span></label>
              <input type="number" formControlName="prixJournalier" class="form-control" min="1" step="0.5"
                     [class.is-invalid]="f['prixJournalier'].touched && f['prixJournalier'].invalid">
              <div class="invalid-feedback">Le tarif journalier doit être strictement positif.</div>
            </div>

            <!-- Couleur -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">Couleur carrosserie <span class="text-danger">*</span></label>
              <input type="text" formControlName="couleur" class="form-control" placeholder="Gris Shark, Noir Perle...">
            </div>

            <!-- Image URL -->
            <div class="col-12 col-md-6">
              <label class="form-label fw-semibold">URL de l'image</label>
              <input type="url" formControlName="imageUrl" class="form-control" placeholder="https://...">
            </div>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
            <a routerLink="/vehicules" class="btn btn-light px-4">Annuler</a>
            <button type="submit" class="btn btn-primary px-4" [disabled]="form.invalid || loading">
              <span *ngIf="loading" class="spinner-border spinner-border-sm me-1"></span>
              {{ isEditMode ? 'Enregistrer les modifications' : 'Créer le véhicule' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VehiculeFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  vehiculeId?: number;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private vehiculeService: VehiculeService,
    private route: ActivatedRoute,
    private router: Router,
    private notification: NotificationService
  ) {}

  get f() { return this.form.controls; }

  ngOnInit(): void {
    this.initForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.vehiculeId = Number(idParam);
      this.loadVehicule(this.vehiculeId);
    }
  }

  initForm(): void {
    this.form = this.fb.group({
      immatriculation: ['', [Validators.required]],
      marque: ['', [Validators.required]],
      modele: ['', [Validators.required]],
      annee: [2024, [Validators.required, Validators.min(1990), Validators.max(2026)]],
      couleur: ['', [Validators.required]],
      carburant: ['ESSENCE', [Validators.required]],
      boite: ['MANUELLE', [Validators.required]],
      nbPlaces: [5, [Validators.required, Validators.min(1), Validators.max(9)]],
      kilometrage: [0, [Validators.required, Validators.min(0)]],
      prixJournalier: [85, [Validators.required, Validators.min(1)]],
      statut: ['DISPONIBLE', [Validators.required]],
      imageUrl: ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80']
    });
  }

  loadVehicule(id: number): void {
    this.vehiculeService.getById(id).subscribe({
      next: (v: Vehicule) => {
        this.form.patchValue(v);
      },
      error: () => {
        this.notification.error('Erreur', 'Véhicule introuvable');
        this.router.navigate(['/vehicules']);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const val = this.form.value;

    if (this.isEditMode && this.vehiculeId) {
      this.vehiculeService.update(this.vehiculeId, val).subscribe({
        next: () => {
          this.notification.success('Succès', 'Véhicule mis à jour');
          this.router.navigate(['/vehicules']);
        },
        error: (err) => {
          this.loading = false;
          this.notification.error('Erreur', err?.error?.message || 'Erreur lors de la mise à jour');
        }
      });
    } else {
      this.vehiculeService.create(val).subscribe({
        next: () => {
          this.notification.success('Succès', 'Nouveau véhicule ajouté');
          this.router.navigate(['/vehicules']);
        },
        error: (err) => {
          this.loading = false;
          this.notification.error('Erreur', err?.error?.message || 'Erreur lors de la création');
        }
      });
    }
  }
}
