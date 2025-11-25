export interface CountryGeoJsonProperties {
  ADMIN: string;
  ISO_A2: string;
  ISO_A3: string;
  POP_EST: number;
  [key: string]: any;
}

export interface CountryInfo {
  description: string;
  capital: string;
  capitalLat: number;
  capitalLng: number;
  funFact: string;
  food: string;
  greeting: string;
}

export interface SelectedCountry {
  name: string;
  isoCode: string;
  lat: number;
  lng: number;
}

export interface QuizQuestion {
  type: 'flag-to-country' | 'country-to-flag';
  correctCountry: CountryGeoJsonProperties;
  options: CountryGeoJsonProperties[];
}

export interface GameStats {
  score: number;
  total: number;
  streak: number;
}