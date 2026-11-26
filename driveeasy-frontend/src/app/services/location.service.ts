import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Location,
  LocationEnrichie,
  LocationRequest,
  RetourRequest,
  SimulationRequest,
  SimulationResponse,
  StatutLocation
} from '../models/location.model';
import { Statistiques } from '../models/stats.model';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private apiUrl = 'http://localhost:8080/api/locations';

  constructor(private http: HttpClient) {}

  getAll(statut?: StatutLocation, clientId?: number, vehiculeId?: number, dateDebut?: string, dateFin?: string): Observable<Location[]> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    if (clientId) params = params.set('clientId', clientId.toString());
    if (vehiculeId) params = params.set('vehiculeId', vehiculeId.toString());
    if (dateDebut) params = params.set('dateDebut', dateDebut);
    if (dateFin) params = params.set('dateFin', dateFin);
    return this.http.get<Location[]>(this.apiUrl, { params });
  }

  getById(id: number): Observable<LocationEnrichie> {
    return this.http.get<LocationEnrichie>(`${this.apiUrl}/${id}`);
  }

  simulerPrix(request: SimulationRequest): Observable<SimulationResponse> {
    return this.http.post<SimulationResponse>(`${this.apiUrl}/simulation`, request);
  }

  create(request: LocationRequest): Observable<Location> {
    return this.http.post<Location>(this.apiUrl, request);
  }

  demarrer(id: number): Observable<Location> {
    return this.http.patch<Location>(`${this.apiUrl}/${id}/depart`, {});
  }

  retourner(id: number, request: RetourRequest): Observable<Location> {
    return this.http.patch<Location>(`${this.apiUrl}/${id}/retour`, request);
  }

  annuler(id: number): Observable<Location> {
    return this.http.patch<Location>(`${this.apiUrl}/${id}/annulation`, {});
  }

  getStatistiques(): Observable<Statistiques> {
    return this.http.get<Statistiques>(`${this.apiUrl}/statistiques`);
  }
}
