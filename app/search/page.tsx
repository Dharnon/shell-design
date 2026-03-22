"use client";

import * as React from "react";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { OfferCard } from "@/components/offer-card";
import { OfferCardSkeleton } from "@/components/skeletons";
import { cn } from "@/lib/utils";
import { SPANISH_REGIONS, type Offer } from "@/lib/types";
import { Tag, Store, Grid3X3, Search, ChevronDown, MapPin } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

const navItems = [
  { label: "Ofertas", href: "/", icon: <Tag /> },
  { label: "Supermercados", href: "/supermarkets", icon: <Store /> },
  { label: "Categorías", href: "/categories", icon: <Grid3X3 /> },
  { label: "Buscar", href: "/search", icon: <Search />, active: true },
];

const MOCK_OFFERS: Offer[] = [
  { id: "offer-1", product: { id: "p1", name: "Leche Semidesnatada 1L", brand: "Pascual", categoryId: "lacteos" }, supermarket: { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 }, discountPct: 25, price: { original: 1.25, current: 0.94, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-02" },
  { id: "offer-2", product: { id: "p2", name: "Pan de Molde Integral", brand: "Bimbo", categoryId: "panaderia" }, supermarket: { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 }, discountPct: 30, price: { original: 2.80, current: 1.96, currency: "€" }, validFrom: "2026-03-20", validUntil: "2026-04-02" },
  { id: "offer-3", product: { id: "p3", name: "Aceite de Oliva Virgen Extra 1L", brand: "Carbonell", categoryId: "aceites" }, supermarket: { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid", activeOffersCount: 18 }, discountPct: 20, price: { original: 7.95, current: 6.36, currency: "€" }, validFrom: "2026-03-18", validUntil: "2026-03-31" },
  { id: "offer-5", product: { id: "p5", name: "Yogur Griego Natural 500g", brand: "Chobani", categoryId: "lacteos" }, supermarket: { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid", activeOffersCount: 31 }, discountPct: 40, price: { original: 4.50, current: 2.70, currency: "€" }, validFrom: "2026-03-22", validUntil: "2026-03-28" },
  { id: "offer-7", product: { id: "p7", name: "Cerveza Sin Alcohol 6x33cl", brand: "Estrella Galicia", categoryId: "bebidas" }, supermarket: { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid", activeOffersCount: 15 }, discountPct: 22, price: { original: 5.99, current: 4.67, currency: "€" }, validFrom: "2026-03-19", validUntil: "2026-03-31" },
  { id: "offer-10", product: { id: "p10", name: "Patatas Fritas Originales 200g", brand: "Lay's", categoryId: "snacks" }, supermarket: { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid", activeOffersCount: 18 }, discountPct: 33, price: { original: 2.35, current: 1.57, currency: "€" }, validFrom: "2026-03-18", validUntil: "2026-03-31" },
  { id: "offer-11", product: { id: "p11", name: "Arroz Bomba 1kg", brand: "La Fallera", categoryId: "arroz" }, supermarket: { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid", activeOffersCount: 31 }, discountPct: 20, price: { original: 2.90, current: 2.32, currency: "€" }, validFrom: "2026-03-21", validUntil: "2026-04-04" },
  { id: "offer-12", product: { id: "p12", name: "Tomate Frito Nat. 2x200g", brand: "Solís", categoryId: "conservas" }, supermarket: { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid", activeOffersCount: 15 }, discountPct: 25, price: { original: 2.10, current: 1.58, currency: "€" }, validFrom: "2026-03-19", validUntil: "2026-03-31" },
];

function RegionSelector({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const selected = SPANISH_REGIONS.find((r) => r.id === value);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 rounded-[var(--radius)] border border-[var(--shell-border)]",
          "bg-[var(--shell-bg)] px-3 py-2 text-sm text-[var(--shell-text)]",
          "hover:bg-[var(--shell-sidebar)] transition-colors"
        )}
      >
        <MapPin className="w-4 h-4 text-[var(--shell-muted)]" />
        <span>{selected?.name ?? "Todas"}</span>
        <ChevronDown className={cn("w-3 h-3 text-[var(--shell-muted)] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 w-64 max-h-64 overflow-y-auto rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)] shadow-md">
          <button
            onClick={() => { onChange(""); setOpen(false); }}
            className={cn(
              "w-full text-left px-3 py-2 text-sm hover:bg-[var(--shell-sidebar)]",
              value === "" && "bg-[var(--shell-accent)] text-[var(--shell-accent-foreground)]"
            )}
          >
            Todas las regiones
          </button>
          {SPANISH_REGIONS.map((region) => (
            <button
              key={region.id}
              onClick={() => { onChange(region.id); setOpen(false); }}
              className={cn(
                "w-full text-left px-3 py-2 text-sm hover:bg-[var(--shell-sidebar)]",
                region.id === value && "bg-[var(--shell-accent)] text-[var(--shell-accent-foreground)]"
              )}
            >
              {region.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";
  const initialRegion = searchParams.get("region") ?? "";

  const [query, setQuery] = React.useState(initialQuery);
  const [regionId, setRegionId] = React.useState(initialRegion);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<Offer[]>([]);
  const [searched, setSearched] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (regionId) params.set("regionId", regionId);
    router.push(`/search?q=${encodeURIComponent(query)}&region=${regionId}`);

    let filtered = [...MOCK_OFFERS];
    if (query) {
      const term = query.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.product.name.toLowerCase().includes(term) ||
          o.product.brand.toLowerCase().includes(term)
      );
    }
    if (regionId) {
      filtered = filtered.filter((o) => o.supermarket.regionId === regionId);
    }

    setTimeout(() => {
      setResults(filtered);
      setLoading(false);
    }, 400);
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--shell-text)]">
          Buscar ofertas
        </h2>
        <p className="text-sm text-[var(--shell-muted)] mt-1">
          Encuentra productos en oferta por nombre o marca
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--shell-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej: leche, aceite, galletas..."
            className={cn(
              "w-full pl-9 pr-4 py-2 rounded-[var(--radius)] border border-[var(--shell-border)]",
              "bg-[var(--shell-bg)] text-sm text-[var(--shell-text)]",
              "placeholder:text-[var(--shell-muted)]",
              "focus:outline-none focus:ring-2 focus:ring-[var(--shell-accent)] focus:border-transparent"
            )}
          />
        </div>
        <button
          type="submit"
          className={cn(
            "px-4 py-2 rounded-[var(--radius)] bg-[var(--shell-accent)] text-[var(--shell-accent-foreground)]",
            "text-sm font-medium hover:opacity-90 transition-opacity"
          )}
        >
          Buscar
        </button>
      </form>

      {loading && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => <OfferCardSkeleton key={i} />)}
        </div>
      )}

      {!loading && searched && (
        <div>
          <p className="text-sm text-[var(--shell-muted)] mb-3">
            {results.length === 0
              ? "No se encontraron resultados"
              : `${results.length} resultado${results.length !== 1 ? "s" : ""} encontrado${results.length !== 1 ? "s" : ""}`}
          </p>
          {results.length > 0 && (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {results.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && !searched && (
        <div className="text-center py-12 text-[var(--shell-muted)]">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>Escribe un producto para buscar ofertas</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[{ label: "Buscar" }]}
      headerActions={<RegionSelector value="" onChange={() => {}} />}
    >
      <Suspense fallback={
        <div className="flex flex-col gap-6 max-w-3xl">
          <div className="h-8 w-48 bg-[var(--shell-border)] animate-pulse rounded" />
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => <OfferCardSkeleton key={i} />)}
          </div>
        </div>
      }>
        <SearchContent />
      </Suspense>
    </AppShell>
  );
}
