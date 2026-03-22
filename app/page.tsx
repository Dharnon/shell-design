"use client";

import * as React from "react";
import { AppShell } from "@/components/app-shell";
import { OfferCard } from "@/components/offer-card";
import { OfferCardSkeleton } from "@/components/skeletons";
import { cn } from "@/lib/utils";
import { SPANISH_REGIONS, type Offer } from "@/lib/types";
import { Tag, Store, Grid3X3, Search, ChevronDown, MapPin } from "lucide-react";

const navItems = [
  { label: "Ofertas", href: "/", icon: <Tag />, active: true },
  { label: "Supermercados", href: "/supermarkets", icon: <Store /> },
  { label: "Categorías", href: "/categories", icon: <Grid3X3 /> },
  { label: "Buscar", href: "/search", icon: <Search /> },
];

interface OffersResponse {
  offers: Offer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function RegionSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const selected = SPANISH_REGIONS.find((r) => r.id === value);

  React.useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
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
        <ChevronDown
          className={cn("w-3 h-3 text-[var(--shell-muted)] transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 w-64 max-h-64 overflow-y-auto rounded-[var(--radius)] border border-[var(--shell-border)] bg-[var(--shell-bg)] shadow-md">
          {SPANISH_REGIONS.map((region) => (
            <button
              key={region.id}
              onClick={() => {
                onChange(region.id);
                setOpen(false);
              }}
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

export default function HomePage() {
  const [regionId, setRegionId] = React.useState<string>("madrid");
  const [offers, setOffers] = React.useState<Offer[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/offers?regionId=${regionId}&limit=12`)
      .then((r) => r.json())
      .then((data: OffersResponse) => {
        setOffers(data.offers);
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar las ofertas");
        setLoading(false);
      });
  }, [regionId]);

  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[{ label: "Ofertas" }]}
      headerActions={
        <RegionSelector value={regionId} onChange={setRegionId} />
      }
    >
      <div className="flex flex-col gap-6">
        {/* Page header */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--shell-text)]">
            Ofertas en Madrid
          </h2>
          <p className="text-sm text-[var(--shell-muted)] mt-1">
            Las mejores ofertas de tu supermercado más cercano
          </p>
        </div>

        {/* Error state */}
        {error && (
          <div className="rounded-[var(--radius)] border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Offers grid */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <OfferCardSkeleton key={i} />
              ))
            : offers.length === 0
            ? <div className="col-span-full text-center py-12 text-[var(--shell-muted)]">
                No hay ofertas disponibles en esta región
              </div>
            : offers.map((offer) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
        </div>

        {/* Load more hint */}
        {!loading && offers.length > 0 && (
          <div className="text-center text-sm text-[var(--shell-muted)]">
            Mostrando {offers.length} ofertas
          </div>
        )}
      </div>
    </AppShell>
  );
}
