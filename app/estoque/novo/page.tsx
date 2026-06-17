"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { addVehicle } from "@/lib/storage";
import { VehicleForm, type VehicleFormData } from "@/components/vehicles/VehicleForm";
import type { Vehicle } from "@/lib/types";

const SURFACE = "#1e293b";
const BORDER  = "#334155";
const TEXT    = "#f8fafc";
const MUTED   = "#94a3b8";

export default function NovoVeiculoPage() {
  const router = useRouter();

  function handleSubmit(data: VehicleFormData) {
    const now = new Date().toISOString();
    const vehicle: Vehicle = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: now,
      ...(data.status === "vendido" ? { soldAt: now } : {}),
    };
    addVehicle(vehicle);
    router.push("/estoque");
  }

  return (
    <div className="p-5 max-w-3xl mx-auto space-y-6">

      <Link
        href="/estoque"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors hover:underline"
        style={{ color: MUTED }}
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao estoque
      </Link>

      <div>
        <h1 className="text-[22px] font-black" style={{ color: TEXT }}>Novo carro</h1>
        <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
          Preencha os dados para adicionar um veículo ao estoque da Bravel Veículos
        </p>
      </div>

      <div
        className="rounded-2xl p-6"
        style={{
          backgroundColor: SURFACE,
          border: `1px solid ${BORDER}`,
          boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
        }}
      >
        <VehicleForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
