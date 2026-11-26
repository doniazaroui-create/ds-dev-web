export interface TopVehicule {
  vehiculeId: number;
  immatriculation: string;
  marque: string;
  modele: string;
  nombreLocations: number;
}

export interface Statistiques {
  chiffreAffairesTotal: number;
  chiffreAffairesMoisCourant: number;
  tauxOccupation: number;
  totalLocations: number;
  locationsEnCours: number;
  locationsReservees: number;
  locationsTerminees: number;
  locationsAnnulees: number;
  topVehicules: TopVehicule[];
  repartitionStatuts: { [key: string]: number };
}
