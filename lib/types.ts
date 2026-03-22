export interface Product {
  id: string;
  name: string;
  brand: string;
  imageUrl?: string;
  categoryId: string;
}

export interface Supermarket {
  id: string;
  name: string;
  chain: string;
  address: string;
  city: string;
  regionId: string;
  logoUrl?: string;
  activeOffersCount: number;
}

export interface OfferPrice {
  original: number;
  current: number;
  currency: string;
}

export interface Offer {
  id: string;
  product: Product;
  supermarket: Supermarket;
  discountPct: number;
  price: OfferPrice;
  validFrom: string;
  validUntil: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  productCount: number;
  offerCount: number;
}

export const SPANISH_REGIONS = [
  { id: "andalucia", name: "Andalucía" },
  { id: "aragon", name: "Aragón" },
  { id: "asturias", name: "Asturias" },
  { id: "baleares", name: "Islas Baleares" },
  { id: "canarias", name: "Canarias" },
  { id: "cantabria", name: "Cantabria" },
  { id: "castilla-la-mancha", name: "Castilla-La Mancha" },
  { id: "castilla-y-leon", name: "Castilla y León" },
  { id: "cataluna", name: "Cataluña" },
  { id: "extremadura", name: "Extremadura" },
  { id: "galicia", name: "Galicia" },
  { id: "la-rioja", name: "La Rioja" },
  { id: "madrid", name: "Comunidad de Madrid" },
  { id: "murcia", name: "Región de Murcia" },
  { id: "navarra", name: "Navarra" },
  { id: "pais-vasco", name: "País Vasco" },
  { id: "valencia", name: "Comunidad Valenciana" },
] as const;

export type RegionId = typeof SPANISH_REGIONS[number]["id"];
