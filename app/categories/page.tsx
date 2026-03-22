"use client";

import * as React from "react";
import { AppShell } from "@/components/app-shell";
import { CategoryCardSkeleton } from "@/components/skeletons";
import { SPANISH_REGIONS, type Category } from "@/lib/types";
import { Tag, Store, Grid3X3, Search, ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const navItems = [
  { label: "Ofertas", href: "/", icon: <Tag /> },
  { label: "Supermercados", href: "/supermarkets", icon: <Store /> },
  { label: "Categorías", href: "/categories", icon: <Grid3X3 />, active: true },
  { label: "Buscar", href: "/search", icon: <Search /> },
];

const MOCK_CATEGORIES: Category[] = [
  { id: "lacteos", name: "Lácteos", icon: "🥛", productCount: 145, offerCount: 28 },
  { id: "panaderia", name: "Panadería", icon: "🍞", productCount: 89, offerCount: 15 },
  { id: "carnes", name: "Carnes", icon: "🥩", productCount: 112, offerCount: 22 },
  { id: "pescado", name: "Pescado", icon: "🐟", productCount: 78, offerCount: 12 },
  { id: "frutas", name: "Frutas", icon: "🍎", productCount: 201, offerCount: 35 },
  { id: "verduras", name: "Verduras", icon: "🥬", productCount: 167, offerCount: 29 },
  { id: "bebidas", name: "Bebidas", icon: "🥤", productCount: 234, offerCount: 41 },
  { id: "snacks", name: "Snacks", icon: "🍿", productCount: 98, offerCount: 18 },
  { id: "conservas", name: "Conservas", icon: "🥫", productCount: 76, offerCount: 14 },
  { id: "aceites", name: "Aceites", icon: "🫒", productCount: 45, offerCount: 9 },
  { id: "galletas", name: "Galletas", icon: "🍪", productCount: 134, offerCount: 24 },
  { id: "limpieza", name: "Limpieza", icon: "🧹", productCount: 189, offerCount: 16 },
  { id: "arroz", name: "Arroz y Pasta", icon: "🍝", productCount: 110, offerCount: 19 },
  { id: "congelados", name: "Congelados", icon: "🧊", productCount: 95, offerCount: 11 },
  { id: "perfumeria", name: "Perfumería", icon: "🧴", productCount: 88, offerCount: 7 },
  { id: "mascotas", name: "Mascotas", icon: "🐶", productCount: 67, offerCount: 10 },
];

export default function CategoriesPage() {
  const [loading, setLoading] = React.useState(true);
  const router = useRouter();

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <AppShell
      nav={navItems}
      breadcrumbs={[{ label: "Categorías" }]}
    >
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--shell-text)]">
            Categorías
          </h2>
          <p className="text-sm text-[var(--shell-muted)] mt-1">
            Explora las ofertas por categoría de producto
          </p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {loading
            ? Array.from({ length: 16 }).map((_, i) => <CategoryCardSkeleton key={i} />)
            : MOCK_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => router.push(`/search?category=${cat.id}`)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-[var(--radius)]",
                    "border border-[var(--shell-border)] bg-[var(--shell-bg)]",
                    "hover:shadow-md hover:border-[var(--shell-accent)] transition-all cursor-pointer text-left w-full"
                  )}
                >
                  <span className="text-4xl">{cat.icon}</span>
                  <span className="text-sm font-semibold text-[var(--shell-text)] text-center">
                    {cat.name}
                  </span>
                  <div className="flex gap-3 text-xs text-[var(--shell-muted)]">
                    <span>{cat.productCount} productos</span>
                    <span className="text-[var(--shell-accent)] font-medium">
                      {cat.offerCount} ofertas
                    </span>
                  </div>
                </button>
              ))}
        </div>
      </div>
    </AppShell>
  );
}
