import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { VehiculeListComponent } from './components/vehicules/vehicule-list/vehicule-list.component';
import { VehiculeFormComponent } from './components/vehicules/vehicule-form/vehicule-form.component';
import { ClientListComponent } from './components/clients/client-list/client-list.component';
import { ClientDetailComponent } from './components/clients/client-detail/client-detail.component';
import { LocationListComponent } from './components/locations/location-list/location-list.component';
import { LocationWizardComponent } from './components/locations/location-wizard/location-wizard.component';
import { LocationRetourComponent } from './components/locations/location-retour/location-retour.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'DriveEasy — Tableau de bord' },
  { path: 'vehicules', component: VehiculeListComponent, title: 'DriveEasy — Véhicules' },
  { path: 'vehicules/new', component: VehiculeFormComponent, title: 'DriveEasy — Nouveau Véhicule' },
  { path: 'vehicules/:id/edit', component: VehiculeFormComponent, title: 'DriveEasy — Modifier Véhicule' },
  { path: 'clients', component: ClientListComponent, title: 'DriveEasy — Clients' },
  { path: 'clients/:id', component: ClientDetailComponent, title: 'DriveEasy — Fiche Client' },
  { path: 'locations', component: LocationListComponent, title: 'DriveEasy — Locations' },
  { path: 'locations/new', component: LocationWizardComponent, title: 'DriveEasy — Nouvelle Location' },
  { path: 'locations/:id/retour', component: LocationRetourComponent, title: 'DriveEasy — Retour Véhicule' },
  { path: '**', redirectTo: 'dashboard' }
];
