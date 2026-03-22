"use client";

import * as React from "react";
import { AppShell } from "@/components/app-shell";
import { OfferCard } from "@/components/offer-card";
import { OfferCardSkeleton } from "@/components/skeletons";
import { SPANISH_REGIONS, type Offer } from "@/lib/types";
import { Tag, Store, Grid3X3, Search, MapPin } from "lucide-react";
import Link from "next/link";

const navItems = [
  { label: "Ofertas", href: "/", icon: <Tag /> },
  { label: "Supermercados", href: "/supermarkets", icon: <Store />, active: true },
  { label: "Categorías", href: "/categories", icon: <Grid3X3 /> },
  { label: "Buscar", href: "/search", icon: <Search /> },
];

const MOCK_SUPERMARKETS: Record<string, { id: string; name: string; chain: string; address: string; city: string; regionId: string }> = {
  "mercadona-madrid-1": { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid" },
  "carrefour-madrid-1": { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid" },
  "dia-madrid-1": { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid" },
  "lidl-madrid-1": { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid" },
  "mercadona-barcelona-1": { id: "mercadona-barcelona-1", name: "Mercadona", chain: "Mercadona", address: "Calle Diagonal 320", city: "Barcelona", regionId: "cataluna" },
  "carrefour-barcelona-1": { id: "carrefour-barcelona-1", name: "Carrefour", chain: "Carrefour", address: "Avinguda Paral·lel 180", city: "Barcelona", regionId: "cataluna" },
};

const MOCK_OFFERS: Offer[] = [
  { id: "offer-1", product: { id: "p1", name: "Leche Semidesnatada 1L", brand: "Pascual", categoryId: "lacteos" }, supermarket: { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 }, discountPct: 25, price: { original: 1.25, current: 0.94, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-02" },
  { id: "offer-2", product: { id: "p2", name: "Pan de Molde Integral", brand: "Bimbo", categoryId: "panaderia" }, supermarket: { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 }, discountPct: 30, price: { original: 2.80, current: 1.96, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-02" },
  { id: "offer-9", product: { id: "p9", name: "Detergente Liquido 60 Lavados", brand: "Dixan", categoryId: "limpieza" }, supermarket: { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 }, discountPct: 28, price: { original: 12.50, current: 9.00, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-02" },
  { id: "offer-3", product: { id: "p3", name: "Aceite de Oliva Virgen Extra 1L", brand: "Carbonell", categoryId: "aceites" }, supermarket: { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid", activeOffersCount: 18 }, discountPct: 20, price: { original: 7.95, current: 6.36, currency: "€" }, validFrom: "2026-03-18", validUntil: "2026-03-31" },
  { id: "offer-4", product: { id: "p4", name: "Atún Claro al Natural 3x80g", brand: "Calvo", categoryId: "conservas" }, supermarket: { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid", activeOffersCount: 18 }, discountPct: 15, price: { original: 3.45, current: 2.93, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-05" },
  { id: "offer-5", product: { id: "p5", name: "Yogur Griego Natural 500g", brand: "Chobani", categoryId: "lacteos" }, supermarket: { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid", activeOffersCount: 31 }, discountPct: 40, price: { original: 4.50, current: 2.70, currency: "€" }, validFrom: "2026-03-22", validUntil: "2026-03-28" },
  { id: "offer-6", product: { id: "p6", name: "Pasta Dinosaurios 500g", brand: "Gullón", categoryId: "galletas" }, supermarket: { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid", activeOffersCount: 31 }, discountPct: 35, price: { original: 2.20, current: 1.43, currency: "€" }, validFrom: "2026-03-21", validUntil: "2026-04-03" },
  { id: "offer-7", product: { id: "p7", name: "Cerveza Sin Alcohol 6x33cl", brand: "Estrella Galicia", categoryId: "bebidas" }, supermarket: { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid", activeOffersCount: 15 }, discountPct: 22, price: { original: 5.99, current: 4.67, currency: "€" }, validFrom: "2026-03-19", validUntil: "2026-03-31" },
  { id: "offer-8", product: { id: "p8", name: "Pollo Entero 1.2kg", brand: "El Pozo", categoryId: "carnes" }, supermarket: { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid", activeOffersCount: 15 }, discountPct: 18, price: { original: 6.80, current: 5.58, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-01" },
];

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function SupermarketDetailPage({ params }: PageProps) {
  const [resolvedParams, setResolvedParams] = React.useState<{ id: string } | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    params.then(setResolvedParams).finally(() => setLoading(false));
  }, [params]);

  if (loading || !resolvedParams) {
    return (
      <AppShell nav={navItems} breadcrumbs={[{ label: "Supermercados", href: "/supermarkets" }, { label: "Cargando..." }]}>
        <div className="flex flex-col gap-6">
          <div className="h-8 w-48 bg-[var(--shell-border)] animate-pulse rounded" />
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <OfferCardSkeleton key={i} />)}
          </div>
        </div>
      </AppShell>
    );
  }

  const { id } = resolvedParams;
  const supermarket = MOCK_SUPERMARKETS[id];
  const offers = MOCK_OFFERS.filter((o) => o.supermarket.id === id);
  const region = SPANISH_REGIONS.find((r) => r.id === supermarket?.regionId);

  if (!supermarket) {
    return (
      <AppShell nav={navItems} breadcrumbs={[{ label: "Supermercados", href: "/supermarkets" }, { label: "No encontrado" }]}>
        <div className="text-center py-12 text-[var(--shell-muted)]">Supermercado no encontrado</div>
      </AppShell>
    );
  }

  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[
        { label: "Supermercados", href: "/supermarkets" },
        { label: `${supermarket.chain} — ${supermarket.city}` },
      ]}
    >
      <div className="flex flex-col gap-6">
        {/* Supermarket header */}
        <div className="flex items-start gap-4 p-4 rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)]">
          <div className="w-14 h-14 rounded-full bg-[var(--shell-accent)] flex items-center justify-center text-white text-xl font-bold shrink-0">
            {supermarket.chain.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-[var(--shell-text)]">{supermarket.chain}</h2>
            <p className="text-sm text-[var(--shell-muted)] flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {supermarket.address}, {supermarket.city}
            </p>
            {region && (
              <p className="text-xs text-[var(--shell-muted)] mt-0.5">{region.name}</p>
            )}
          </div>
          <div className="text-right">
            <span className="inline-flex items-center rounded-[var(--radius)] bg-green-100 text-green-700 px-3 py-1 text-sm font-medium">
              {offers.length} ofertas activas
            </span>
          </div>
        </div>

        {/* Offers grid */}
        <div>
          <h3 className="text-lg font-semibold text-[var(--shell-text)] mb-3">Ofertas disponibles</h3>
          {offers.length === 0 ? (
            <div className="text-center py-12 text-[var(--shell-muted)]">No hay ofertas activas</div>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {offers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
