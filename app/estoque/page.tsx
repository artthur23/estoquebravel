"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Car, Plus, Search } from "lucide-react";
import { getVehicles } from "@/lib/storage";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import type { Vehicle } from "@/lib/types";

const SURFACE = "#1e293b";
const SURF2   = "#172033";
const BORDER  = "#334155";
const ACCENT  = "#5d87ff";
const TEXT    = "#f8fafc";
const MUTED   = "#94a3b8";

type FilterTab = "todos" | "disponivel" | "reservado" | "vendido" | "girar" | "em_preparacao";

function daysInStock(v: Vehicle): number {
  const ref = v.acquiredAt ?? v.createdAt;
  return Math.floor((Date.now() - new Date(ref).getTime()) / (1000 * 60 * 60 * 24));
}

export default function EstoquePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState<FilterTab>("todos");
  const [mounted,  setMounted]  = useState(false);

  useEffect(() => {
    setVehicles(getVehicles());
    setMounted(true);
  }, []);

  const counts = useMemo(() => ({
    todos:        vehicles.length,
    disponivel:   vehicles.filter((v) => v.status === "disponivel").length,
    reservado:    vehicles.filter((v) => v.status === "reservado").length,
    vendido:      vehicles.filter((v) => v.status === "vendido").length,
    girar:        vehicles.filter((v) => v.status !== "vendido" && daysInStock(v) >= 90).length,
    em_preparacao: vehicles.filter((v) => v.status === "em_preparacao").length,
  }), [vehicles]);

  const FILTER_TABS: { value: FilterTab; label: string }[] = [
    { value: "todos",         label: "Todos" },
    { value: "disponivel",    label: "Disponíveis" },
    { value: "reservado",     label: "Reservados" },
    { value: "em_preparacao", label: "Em preparação" },
    { value: "vendido",       label: "Vendidos" },
    { value: "girar",         label: "Girar (+90d)" },
  ];

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return vehicles.filter((v) => {
      let okStatus: boolean;
      if (filter === "todos")         okStatus = true;
      else if (filter === "girar")    okStatus = v.status !== "vendido" && daysInStock(v) >= 90;
      else                            okStatus = v.status === filter;

      const okSearch =
        !q ||
        v.name.toLowerCase().includes(q)  ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.color?.toLowerCase().includes(q) ||
        v.category?.toLowerCase().includes(q);

      return okStatus && okSearch;
    });
  }, [vehicles, search, filter]);

  if (!mounted) return null;

  return (
    <div className="p-5 space-y-6 max-w-400 mx-auto">

      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-black" style={{ color: TEXT }}>Estoque</h1>
          <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
            {counts.todos} veículos · {counts.disponivel} disponíveis
            {counts.girar > 0 && (
              <span style={{ color: "#fa896b" }}> · {counts.girar} p/ girar</span>
            )}
          </p>
        </div>
        <Link
          href="/estoque/novo"
          className="inline-flex items-center gap-2 text-[13px] font-semibold px-4 rounded-xl shrink-0 transition-opacity hover:opacity-90"
          style={{ height: "36px", background: "linear-gradient(135deg, #5d87ff 0%, #3b5fd6 100%)", color: "#fff", boxShadow: "0 2px 12px rgba(93,135,255,0.35)" }}
        >
          <Plus className="w-4 h-4" />
          Novo carro
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div
          className="relative flex-1 sm:max-w-sm flex items-center gap-2.5 px-3.5 rounded-xl"
          style={{ height: "40px", backgroundColor: SURF2, border: `1px solid ${BORDER}` }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: MUTED }} />
          <input
            type="text"
            placeholder="Buscar por nome, marca, modelo, cor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-[13px] outline-none w-full"
            style={{ color: TEXT, caretColor: ACCENT }}
          />
        </div>

        <div
          className="flex items-center gap-0.5 rounded-xl p-1 self-start sm:self-auto flex-wrap"
          style={{ backgroundColor: SURF2, border: `1px solid ${BORDER}` }}
        >
          {FILTER_TABS.map((tab) => {
            const count  = counts[tab.value];
            const active = filter === tab.value;
            const isGirar = tab.value === "girar";
            return (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all whitespace-nowrap"
                style={{
                  backgroundColor: active ? (isGirar ? "#fa896b" : ACCENT) : "transparent",
                  color: active ? "#fff" : isGirar && count > 0 ? "#fa896b" : MUTED,
                }}
              >
                {tab.label}
                <span
                  className="text-[11px] font-black tabular-nums"
                  style={{ color: active ? "rgba(255,255,255,0.75)" : "rgba(71,92,122,0.6)" }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid or empty */}
      {filtered.length === 0 ? (
        <EmptyState search={search} filter={filter} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
          {filtered.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ search, filter }: { search: string; filter: FilterTab }) {
  const label: Record<FilterTab, string> = {
    todos:         "no estoque",
    disponivel:    "disponíveis",
    reservado:     "reservados",
    vendido:       "vendidos",
    girar:         "para girar",
    em_preparacao: "em preparação",
  };

  return (
    <div
      className="rounded-2xl py-20 flex flex-col items-center gap-5 text-center"
      style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}
    >
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: SURF2 }}>
        <Car className="w-7 h-7" style={{ color: MUTED }} />
      </div>
      <div>
        <p className="text-[15px] font-bold" style={{ color: TEXT }}>Nenhum veículo encontrado</p>
        <p className="text-[13px] mt-1" style={{ color: MUTED }}>
          {search ? `Sem resultados para "${search}"` : `Sem veículos ${label[filter]}`}
        </p>
      </div>
      <Link
        href="/estoque/novo"
        className="inline-flex items-center gap-2 text-[13px] font-semibold px-4 rounded-xl transition-opacity hover:opacity-90"
        style={{ height: "36px", background: "linear-gradient(135deg, #5d87ff 0%, #3b5fd6 100%)", color: "#fff" }}
      >
        <Plus className="w-3.5 h-3.5" />
        Cadastrar veículo
      </Link>
    </div>
  );
}
