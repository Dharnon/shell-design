"use client";

import * as React from "react";
import { AppShell } from "@/components/app-shell";
import { SupermarketCardSkeleton } from "@/components/skeletons";
import { cn } from "@/lib/utils";
import { SPANISH_REGIONS, type Supermarket } from "@/lib/types";
import { Tag, Store, Grid3X3, Search, ChevronDown, MapPin } from "lucide-react";
import Link from "next/link";

const navItems = [
  { label: "Ofertas", href: "/", icon: <Tag /> },
  { label: "Supermercados", href: "/supermarkets", icon: <Store />, active: true },
  { label: "Categorías", href: "/categories", icon: <Grid3X3 /> },
  { label: "Buscar", href: "/search", icon: <Search /> },
];

const MOCK_SUPERMARKETS: Supermarket[] = [
  { id: "mercadona-madrid-1", name: "Mercadona", chain: "Mercadona", address: "Calle Gran Vía 42", city: "Madrid", regionId: "madrid", activeOffersCount: 24 },
  { id: "carrefour-madrid-1", name: "Carrefour", chain: "Carrefour", address: "Calle Alcalá 210", city: "Madrid", regionId: "madrid", activeOffersCount: 18 },
  { id: "dia-madrid-1", name: "Dia", chain: "Dia", address: "Calle Fuencarral 88", city: "Madrid", regionId: "madrid", activeOffersCount: 31 },
  { id: "lidl-madrid-1", name: "Lidl", chain: "Lidl", address: "Calle Serrano 156", city: "Madrid", regionId: "madrid", activeOffersCount: 15 },
  { id: "mercadona-barcelona-1", name: "Mercadona", chain: "Mercadona", address: "Calle Diagonal 320", city: "Barcelona", regionId: "cataluna", activeOffersCount: 22 },
  { id: "carrefour-barcelona-1", name: "Carrefour", chain: "Carrefour", address: "Avinguda Paral·lel 180", city: "Barcelona", regionId: "cataluna", activeOffersCount: 19 },
  { id: "mercadona-valencia-1", name: "Mercadona", chain: "Mercadona", address: "Av. del Puerto 55", city: "Valencia", regionId: "valencia", activeOffersCount: 21 },
  { id: "carrefour-sevilla-1", name: "Carrefour", chain: "Carrefour", address: "Av. Kansas City 40", city: "Sevilla", regionId: "andalucia", activeOffersCount: 16 },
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
        <span>{selected?.name ?? "Selecciona región"}</span>
        <ChevronDown className={cn("w-3 h-3 text-[var(--shell-muted)] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 w-64 max-h-64 overflow-y-auto rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)] shadow-md">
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

export default function SupermarketsPage() {
  const [regionId, setRegionId] = React.useState<string>("madrid");
  const [loading, setLoading] = React.useState(true);
  const supermarkets = MOCK_SUPERMARKETS.filter((s) => s.regionId === regionId);

  React.useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [regionId]);

  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[{ label: "Supermercados" }]}
      headerActions={<RegionSelector value={regionId} onChange={setRegionId} />}
    >
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--shell-text)]">
            Supermercados
          </h2>
          <p className="text-sm text-[var(--shell-muted)] mt-1">
            Encuentra todos los supermercados disponibles en tu región
          </p>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SupermarketCardSkeleton key={i} />)
            : supermarkets.map((s) => (
                <Link key={s.id} href={`/supermarkets/${s.id}`}>
                  <div className={cn(
                    "flex flex-col gap-3 p-4 rounded-[var(--radius)] border border-[var(--shell-border)]",
                    "bg-[var(--shell-bg)] hover:shadow-md transition-shadow cursor-pointer"
                  )}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[var(--shell-accent)] flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {s.chain.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[var(--shell-text)]">{s.chain}</p>
                        <p className="text-xs text-[var(--shell-muted)]">{s.city}</p>
                      </div>
                      <span className="inline-flex items-center rounded-[var(--radius)] bg-green-100 text-green-700 px-2 py-0.5 text-xs font-medium">
                        {s.activeOffersCount} ofertas
                      </span>
                    </div>
                    <p className="text-xs text-[var(--shell-muted)] flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {s.address}
                    </p>
                  </div>
                </Link>
              ))}
        </div>

        {!loading && supermarkets.length === 0 && (
          <div className="text-center py-12 text-[var(--shell-muted)]">
            No hay supermercados en esta región
          </div>
        )}
      </div>
    </AppShell>
  );
}
