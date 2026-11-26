import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-2">
      <div class="container-fluid px-4">
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold text-primary-emphasis" routerLink="/dashboard">
          <span class="badge bg-primary fs-5 p-2 rounded-3"><i class="bi bi-car-front-fill"></i></span>
          <span class="fs-4 text-white">Drive<span class="text-primary">Easy</span></span>
        </a>
        <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navContent">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navContent">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-1">
            <li class="nav-item">
              <a class="nav-link px-3 py-2 rounded-2" routerLink="/dashboard" routerLinkActive="active bg-primary text-white">
                <i class="bi bi-speedometer2 me-1"></i> Tableau de bord
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3 py-2 rounded-2" routerLink="/vehicules" routerLinkActive="active bg-primary text-white">
                <i class="bi bi-truck-front me-1"></i> Véhicules
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3 py-2 rounded-2" routerLink="/clients" routerLinkActive="active bg-primary text-white">
                <i class="bi bi-people me-1"></i> Clients
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link px-3 py-2 rounded-2" routerLink="/locations" routerLinkActive="active bg-primary text-white">
                <i class="bi bi-calendar-check me-1"></i> Locations
              </a>
            </li>
          </ul>
          <div class="d-flex align-items-center gap-3">
            <a routerLink="/locations/new" class="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
              <i class="bi bi-plus-circle"></i>
              <span>Nouvelle Location</span>
            </a>
            <span class="badge bg-secondary-subtle text-secondary border px-3 py-2">
              <i class="bi bi-hdd-network text-success me-1"></i> Microservices Active
            </span>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav-link {
      color: #94a3b8;
      font-weight: 500;
      transition: all 0.2s;
    }
    .nav-link:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.05);
    }
  `]
})
export class NavbarComponent {}
