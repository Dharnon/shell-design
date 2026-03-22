"use client";

import { Offer } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MapPin, Calendar } from "lucide-react";

interface OfferCardProps {
  offer: Offer;
  className?: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
  });
}

function formatPrice(value: number, currency: string): string {
  return `${currency}${value.toFixed(2)}`;
}

export function OfferCard({ offer, className }: OfferCardProps) {
  const { product, supermarket, discountPct, price, validFrom, validUntil } = offer;

  return (
    <div
      className={cn(
        "group flex flex-col rounded-[var(--radius)] border border-[var(--shell-border)]",
        "bg-[var(--shell-bg)] overflow-hidden hover:shadow-md transition-shadow duration-200",
        className
      )}
    >
      {/* Discount badge */}
      <div className="relative px-3 pt-3">
        <span className="absolute top-3 left-3 inline-flex items-center rounded-[var(--radius)] bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
          -{discountPct}%
        </span>
      </div>

      {/* Product image placeholder */}
      <div className="flex items-center justify-center h-32 bg-[var(--shell-sidebar)] mx-3 mt-3 rounded-[var(--radius)]">
        <span className="text-4xl opacity-50 select-none">
          {product.categoryId === "lacteos" && "🥛"}
          {product.categoryId === "panaderia" && "🍞"}
          {product.categoryId === "carnes" && "🥩"}
          {product.categoryId === "pescado" && "🐟"}
          {product.categoryId === "frutas" && "🍎"}
          {product.categoryId === "verduras" && "🥬"}
          {product.categoryId === "bebidas" && "🥤"}
          {product.categoryId === "snacks" && "🍿"}
          {product.categoryId === "conservas" && "🥫"}
          {product.categoryId === "aceites" && "🫒"}
          {product.categoryId === "galletas" && "🍪"}
          {product.categoryId === "limpieza" && "🧹"}
          {!["lacteos","panaderia","carnes","pescado","frutas","verduras","bebidas","snacks","conservas","aceites","galletas","limpieza"].includes(product.categoryId) && "📦"}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-3 gap-2">
        {/* Product name */}
        <div className="flex-1">
          <p className="text-xs text-[var(--shell-muted)] mb-0.5">{product.brand}</p>
          <h3 className="text-sm font-semibold text-[var(--shell-text)] leading-tight line-clamp-2">
            {product.name}
          </h3>
        </div>

        {/* Supermarket */}
        <div className="flex items-center gap-1.5 text-xs text-[var(--shell-muted)]">
          <StoreIcon className="w-3 h-3 shrink-0" />
          <span className="truncate">{supermarket.name} — {supermarket.city}</span>
        </div>

        {/* Pricing */}
        <div className="flex items-baseline gap-2 pt-1 border-t border-[var(--shell-border)]">
          <span className="text-lg font-bold text-[var(--shell-text)]">
            {formatPrice(price.current, price.currency)}
          </span>
          <span className="text-sm text-[var(--shell-muted)] line-through">
            {formatPrice(price.original, price.currency)}
          </span>
        </div>

        {/* Valid dates */}
        <div className="flex items-center gap-1.5 text-xs text-[var(--shell-muted)]">
          <Calendar className="w-3 h-3 shrink-0" />
          <span>
            {formatDate(validFrom)} — {formatDate(validUntil)}
          </span>
        </div>
      </div>
    </div>
  );
}

function StoreIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
    </svg>
  );
}
