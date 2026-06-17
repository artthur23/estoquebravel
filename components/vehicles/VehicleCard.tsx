"use client";

import Link from "next/link";
import { Chip } from "@heroui/react";
import { Star } from "lucide-react";
import { formatCurrency, formatKm } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

const CARD    = "#1e293b";
const BORDER  = "#334155";
const TEXT    = "#f8fafc";
const TEXT2   = "#94a3b8";
const TEXT3   = "#64748b";
const ACCENT  = "#5d87ff";
const GREEN   = "#13deb9";
const YELLOW  = "#ffae1f";
const PURPLE  = "#a78bfa";

const STATUS_CFG = {
  disponivel:     { label: "Disponível",    chipColor: "success" as const },
  reservado:      { label: "Reservado",     chipColor: "warning" as const },
  vendido:        { label: "Vendido",       chipColor: "default" as const },
  em_preparacao:  { label: "Em preparo",    chipColor: "default" as const },
} as const;

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1503736334956-4c8f8e4733e7?w=800&q=80&auto=format&fit=crop";

function daysInStock(date: string): number {
  return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
}

function formatCompact(v: number): string {
  if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (v >= 1_000)     return `R$ ${Math.round(v / 1_000)} mil`;
  return formatCurrency(v);
}

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const sc       = STATUS_CFG[vehicle.status] ?? STATUS_CFG.disponivel;
  const coverUrl = vehicle.images?.[0] ?? vehicle.imageUrl ?? PLACEHOLDER_IMAGE;
  const days     = daysInStock(vehicle.acquiredAt ?? vehicle.createdAt);
  const discount = vehicle.tablePrice - vehicle.minPrice;
  const profit   = vehicle.minPrice - vehicle.cost;
  const isSold   = vehicle.status === "vendido";
  const isPrep   = vehicle.status === "em_preparacao";

  return (
    <Link
      href={`/estoque/${vehicle.id}`}
      className={`group block rounded-xl overflow-hidden transition-all duration-200 ${isSold || isPrep ? "opacity-60" : ""}`}
      style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}
      onMouseEnter={(e) => {
        if (isSold || isPrep) return;
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "translateY(-4px)";
        el.style.borderColor = ACCENT;
        el.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "translateY(0)";
        el.style.borderColor = BORDER;
        el.style.boxShadow = "none";
      }}
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ height: "200px" }}>
        <img
          src={coverUrl}
          alt={vehicle.name}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, transparent 40%, rgba(15,23,42,0.85) 100%)" }}
        />

        {/* Days badge */}
        <span
          className="absolute top-3 left-3 text-[10px] font-semibold px-2 py-1 rounded-lg"
          style={{ backgroundColor: "rgba(0,0,0,0.5)", color: "rgba(255,255,255,0.8)", backdropFilter: "blur(4px)" }}
        >
          {days}d
        </span>

        {/* Premium badge */}
        {vehicle.isPremium && (
          <span
            className="absolute top-3 left-12 text-[9px] font-black px-2 py-1 rounded-lg flex items-center gap-1"
            style={{ backgroundColor: "rgba(255,174,31,0.25)", color: YELLOW, backdropFilter: "blur(4px)", border: "1px solid rgba(255,174,31,0.4)" }}
          >
            <Star className="w-2.5 h-2.5" />
            PREMIUM
          </span>
        )}

        {/* Status badge */}
        <Chip
          size="sm"
          variant="soft"
          color={sc.chipColor}
          className="absolute top-3 right-3 backdrop-blur-sm text-[10px] font-bold"
        >
          {sc.label}
        </Chip>

        {/* Multiple images count */}
        {(vehicle.images?.length ?? 0) > 1 && (
          <span
            className="absolute bottom-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-md"
            style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.8)" }}
          >
            +{vehicle.images.length - 1} fotos
          </span>
        )}

        {/* Price overlay */}
        <div className="absolute bottom-3 left-3">
          <p className="text-white text-[16px] font-black tabular-nums leading-none"
            style={{ textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}>
            {formatCompact(vehicle.tablePrice)}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[9px] font-black tracking-[0.2em] uppercase" style={{ color: TEXT3 }}>
              {vehicle.brand}
            </p>
            {vehicle.category && (
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                style={{ backgroundColor: "rgba(93,135,255,0.15)", color: ACCENT }}
              >
                {vehicle.category}
              </span>
            )}
          </div>
          <h3 className="text-[14px] font-bold line-clamp-1 mt-0.5" style={{ color: TEXT }}>
            {vehicle.name}
          </h3>
          <p className="text-[12px] mt-1.5" style={{ color: TEXT2 }}>
            {vehicle.year}
            <span className="mx-1.5" style={{ color: TEXT3 }}>·</span>
            {formatKm(vehicle.km)}
            {vehicle.color && (
              <>
                <span className="mx-1.5" style={{ color: TEXT3 }}>·</span>
                {vehicle.color}
              </>
            )}
          </p>
        </div>

        {/* Min price row */}
        <div
          className="rounded-lg px-3.5 py-2.5"
          style={{ backgroundColor: "rgba(19,222,185,0.06)", border: "1px solid rgba(19,222,185,0.15)" }}
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(19,222,185,0.7)" }}>
                Mínimo
              </p>
              <p className="text-[16px] font-black tabular-nums leading-none" style={{ color: GREEN }}>
                {formatCompact(vehicle.minPrice)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wide mb-0.5" style={{ color: "rgba(19,222,185,0.5)" }}>
                desconto
              </p>
              <p className="text-[12px] font-bold tabular-nums" style={{ color: "rgba(19,222,185,0.8)" }}>
                -{formatCompact(discount)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center rounded-lg overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
          <div className="flex-1 text-center py-2.5">
            <p className="text-[9px] uppercase tracking-wide font-semibold" style={{ color: TEXT3 }}>Custo</p>
            <p className="text-[12px] font-semibold mt-0.5 tabular-nums" style={{ color: vehicle.cost > 0 ? TEXT2 : TEXT3 }}>
              {vehicle.cost > 0 ? formatCompact(vehicle.cost) : "—"}
            </p>
          </div>
          <div style={{ width: "1px", height: "36px", backgroundColor: BORDER }} />
          <div className="flex-1 text-center py-2.5">
            <p className="text-[9px] uppercase tracking-wide font-semibold" style={{ color: TEXT3 }}>Lucro</p>
            <p className="text-[12px] font-semibold mt-0.5 tabular-nums" style={{ color: vehicle.cost > 0 && profit > 0 ? GREEN : TEXT3 }}>
              {vehicle.cost > 0 ? formatCompact(profit) : "—"}
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: ACCENT }}>
          Ver detalhes →
        </p>
      </div>
    </Link>
  );
}
