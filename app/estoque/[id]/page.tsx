"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, BadgeCheck, CheckCircle2, ChevronLeft, ChevronRight,
  Pencil, Star, Tag, Trash2, X,
} from "lucide-react";
import { Button, Chip } from "@heroui/react";
import { deleteVehicle, getVehicleById, updateVehicle } from "@/lib/storage";
import { formatCurrency, formatKm } from "@/lib/format";
import type { Vehicle, VehicleStatus } from "@/lib/types";

const SURFACE = "#1e293b";
const SURF2   = "#172033";
const BORDER  = "#334155";
const ACCENT  = "#5d87ff";
const TEXT    = "#f8fafc";
const MUTED   = "#94a3b8";
const SUCCESS = "#13deb9";
const WARN    = "#ffae1f";
const DANGER  = "#fa896b";
const YELLOW  = "#ffae1f";

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1503736334956-4c8f8e4733e7?w=800&q=80&auto=format&fit=crop";

function daysFromDate(date: string) {
  return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
}

const STATUS_CFG: Record<VehicleStatus, { label: string; chipColor: "success" | "warning" | "default" }> = {
  disponivel:    { label: "Disponível", chipColor: "success" },
  reservado:     { label: "Reservado",  chipColor: "warning" },
  vendido:       { label: "Vendido",    chipColor: "default" },
  em_preparacao: { label: "Em preparo", chipColor: "default" },
};

// ── Primitives ────────────────────────────────────────────────────────────────

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl ${className}`}
      style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}`, boxShadow: "0 4px 24px rgba(0,0,0,0.25)" }}>
      {children}
    </div>
  );
}

function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative rounded-2xl w-full max-w-md z-10 overflow-hidden"
        style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}`, boxShadow: "0 24px 64px rgba(0,0,0,0.6)" }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h2 className="text-[15px] font-bold" style={{ color: TEXT }}>{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 transition-colors hover:bg-white/5" style={{ color: MUTED }}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const inpBase: React.CSSProperties = {
  backgroundColor: SURF2, border: `1px solid ${BORDER}`, color: TEXT,
  borderRadius: "10px", height: "40px", paddingLeft: "12px", paddingRight: "12px",
  fontSize: "13px", outline: "none", width: "100%",
};
const labelCls = "block text-[10px] font-bold tracking-[0.12em] uppercase mb-1.5";

// ── Image gallery ─────────────────────────────────────────────────────────────

function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const [idx, setIdx] = useState(0);
  const imgs = images.length > 0 ? images : [PLACEHOLDER_IMAGE];
  const current = imgs[idx] ?? PLACEHOLDER_IMAGE;

  return (
    <div className="relative" style={{ height: "300px" }}>
      <img
        src={current}
        alt={name}
        className="w-full h-full object-cover"
        onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
      />
      <div className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, transparent 50%, rgba(10,17,34,0.8) 100%)" }} />

      {/* Arrows */}
      {imgs.length > 1 && (
        <>
          <button
            onClick={() => setIdx((i) => (i - 1 + imgs.length) % imgs.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 transition-colors"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", backdropFilter: "blur(4px)" }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIdx((i) => (i + 1) % imgs.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 transition-colors"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", backdropFilter: "blur(4px)" }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {imgs.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className="rounded-full transition-all"
                style={{
                  width: i === idx ? "18px" : "6px", height: "6px",
                  backgroundColor: i === idx ? "#fff" : "rgba(255,255,255,0.4)",
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Thumbnails row */}
      {imgs.length > 1 && (
        <div className="absolute bottom-10 right-3 flex gap-1.5">
          {imgs.slice(0, 5).map((url, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-md overflow-hidden transition-all"
              style={{ width: "36px", height: "28px", opacity: i === idx ? 1 : 0.55, border: i === idx ? `2px solid ${ACCENT}` : "2px solid transparent" }}>
              <img src={url} alt="" className="w-full h-full object-cover"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Edit Margin Modal ──────────────────────────────────────────────────────────

function EditMarginModal({ vehicle, onSave, onClose }: {
  vehicle: Vehicle;
  onSave: (d: Pick<Vehicle, "tablePrice" | "minPrice" | "cost">) => void;
  onClose: () => void;
}) {
  const [tablePrice, setTablePrice] = useState(vehicle.tablePrice.toString());
  const [minPrice,   setMinPrice]   = useState(vehicle.minPrice.toString());
  const [cost,       setCost]       = useState(vehicle.cost.toString());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({ tablePrice: parseFloat(tablePrice) || 0, minPrice: parseFloat(minPrice) || 0, cost: parseFloat(cost) || 0 });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {[
        { label: "Preço Tabela (R$)", value: tablePrice, set: setTablePrice },
        { label: "Preço Mínimo (R$)", value: minPrice,   set: setMinPrice },
        { label: "Custo (R$)",        value: cost,       set: setCost },
      ].map(({ label, value, set }) => (
        <div key={label}>
          <label className={labelCls} style={{ color: MUTED }}>{label}</label>
          <input type="number" step="0.01" min="0" style={inpBase} value={value} onChange={(e) => set(e.target.value)} />
        </div>
      ))}
      <div className="flex gap-2 justify-end pt-2" style={{ borderTop: `1px solid ${BORDER}` }}>
        <Button type="button" variant="outline" size="sm" onPress={onClose} className="font-semibold">Cancelar</Button>
        <Button type="submit" variant="primary" size="sm" className="font-semibold">Salvar margem</Button>
      </div>
    </form>
  );
}

// ── Edit Car Modal ─────────────────────────────────────────────────────────────

function EditCarModal({ vehicle, onSave, onClose }: {
  vehicle: Vehicle;
  onSave: (d: Partial<Vehicle>) => void;
  onClose: () => void;
}) {
  const [name,     setName]     = useState(vehicle.name);
  const [km,       setKm]       = useState(vehicle.km.toString());
  const [color,    setColor]    = useState(vehicle.color ?? "");
  const [category, setCategory] = useState(vehicle.category ?? "");
  const [imgUrl,   setImgUrl]   = useState(vehicle.images?.[0] ?? vehicle.imageUrl ?? "");
  const [status,   setStatus]   = useState<VehicleStatus>(vehicle.status);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const images = imgUrl.trim() ? [imgUrl.trim(), ...(vehicle.images ?? []).slice(1)] : vehicle.images;
    onSave({ name, km: parseInt(km) || 0, color, category, images, imageUrl: imgUrl.trim() || vehicle.imageUrl, status });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelCls} style={{ color: MUTED }}>Nome do veículo</label>
        <input type="text" required style={inpBase} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls} style={{ color: MUTED }}>Quilometragem</label>
          <input type="number" min="0" style={inpBase} value={km} onChange={(e) => setKm(e.target.value)} />
        </div>
        <div>
          <label className={labelCls} style={{ color: MUTED }}>Cor</label>
          <input type="text" style={inpBase} value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelCls} style={{ color: MUTED }}>Categoria</label>
        <input type="text" style={inpBase} placeholder="SUV, Sedan, Hatch..." value={category} onChange={(e) => setCategory(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} style={{ color: MUTED }}>URL da foto principal</label>
        <input type="url" style={inpBase} placeholder="https://..." value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} style={{ color: MUTED }}>Status</label>
        <select style={{ ...inpBase, height: "40px" }} value={status} onChange={(e) => setStatus(e.target.value as VehicleStatus)}>
          <option value="disponivel">Disponível</option>
          <option value="reservado">Reservado</option>
          <option value="em_preparacao">Em preparação</option>
          <option value="vendido">Vendido</option>
        </select>
      </div>
      <div className="flex gap-2 justify-end pt-2" style={{ borderTop: `1px solid ${BORDER}` }}>
        <Button type="button" variant="outline" size="sm" onPress={onClose} className="font-semibold">Cancelar</Button>
        <Button type="submit" variant="primary" size="sm" className="font-semibold">Salvar alterações</Button>
      </div>
    </form>
  );
}

// ── Confirm Modal ──────────────────────────────────────────────────────────────

function ConfirmModal({ open, onClose, onConfirm, title, description, confirmLabel = "Confirmar", danger = false }: {
  open: boolean; onClose: () => void; onConfirm: () => void;
  title: string; description: string; confirmLabel?: string; danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        <p className="text-[13px] leading-relaxed" style={{ color: MUTED }}>{description}</p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onPress={onClose} className="font-semibold">Cancelar</Button>
          <Button variant={danger ? "danger-soft" : "primary"} size="sm" onPress={onConfirm} className="font-semibold">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// ── Admin column ──────────────────────────────────────────────────────────────

function AdminCol({ label, value, valueColor, sub }: { label: string; value: string; valueColor: string; sub?: string }) {
  return (
    <div className="rounded-xl p-3.5 text-center" style={{ backgroundColor: SURF2, border: `1px solid ${BORDER}` }}>
      <p className="text-[9px] font-black tracking-widest uppercase" style={{ color: MUTED }}>{label}</p>
      <p className="text-[13px] font-black mt-1 tabular-nums leading-tight" style={{ color: valueColor }}>{value}</p>
      {sub && <p className="text-[9px] mt-1" style={{ color: MUTED }}>{sub}</p>}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function VeiculoDetalhePage() {
  const params = useParams();
  const router = useRouter();
  const id     = params.id as string;

  const [vehicle,           setVehicle]           = useState<Vehicle | null>(null);
  const [notFound,          setNotFound]          = useState(false);
  const [mounted,           setMounted]           = useState(false);
  const [toast,             setToast]             = useState<string | null>(null);
  const [showEditMargin,    setShowEditMargin]    = useState(false);
  const [showEditCar,       setShowEditCar]       = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showConfirmSold,   setShowConfirmSold]   = useState(false);

  useEffect(() => {
    const v = getVehicleById(id);
    if (v) setVehicle(v); else setNotFound(true);
    setMounted(true);
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!mounted) return null;

  if (notFound) {
    return (
      <div className="p-5 max-w-4xl mx-auto">
        <Card className="py-20 flex flex-col items-center gap-4 text-center">
          <p className="text-[15px] font-semibold" style={{ color: TEXT }}>Veículo não encontrado</p>
          <p className="text-[13px]" style={{ color: MUTED }}>Este carro pode ter sido removido.</p>
          <Link href="/estoque" className="inline-flex items-center gap-2 text-[13px] font-semibold px-4 h-9 rounded-xl"
            style={{ color: MUTED, border: `1px solid ${BORDER}` }}>
            <ArrowLeft className="w-4 h-4" />Voltar ao estoque
          </Link>
        </Card>
      </div>
    );
  }

  if (!vehicle) return null;

  const sc          = STATUS_CFG[vehicle.status] ?? STATUS_CFG.disponivel;
  const stockDays   = daysFromDate(vehicle.acquiredAt ?? vehicle.createdAt);
  const discount    = vehicle.tablePrice - vehicle.minPrice;
  const profit      = vehicle.tablePrice - vehicle.cost;
  const profitAtMin = vehicle.minPrice - vehicle.cost;
  const isSold      = vehicle.status === "vendido";
  const hasCost     = vehicle.cost > 0;
  const images      = vehicle.images?.length ? vehicle.images : vehicle.imageUrl ? [vehicle.imageUrl] : [];

  function handleSaveMargin(data: Pick<Vehicle, "tablePrice" | "minPrice" | "cost">) {
    const updated = { ...vehicle!, ...data };
    updateVehicle(updated); setVehicle(updated); setShowEditMargin(false); setToast("Margem atualizada");
  }

  function handleSaveCar(data: Partial<Vehicle>) {
    const updated = { ...vehicle!, ...data };
    updateVehicle(updated); setVehicle(updated); setShowEditCar(false); setToast("Veículo atualizado");
  }

  function handleMarkSold() {
    const updated: Vehicle = { ...vehicle!, status: "vendido", soldAt: new Date().toISOString() };
    updateVehicle(updated); setVehicle(updated); setShowConfirmSold(false); setToast("Veículo marcado como vendido");
  }

  function handleDelete() {
    deleteVehicle(id); router.push("/estoque");
  }

  return (
    <div className="p-5 max-w-4xl mx-auto space-y-5">

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-[13px] font-semibold"
          style={{ backgroundColor: SURFACE, border: "1px solid rgba(19,222,185,0.3)", boxShadow: "0 8px 24px rgba(0,0,0,0.4)", color: TEXT }}>
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: SUCCESS }} />
          {toast}
        </div>
      )}

      {/* Back */}
      <Link href="/estoque" className="inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors hover:underline" style={{ color: MUTED }}>
        <ArrowLeft className="w-4 h-4" />
        Voltar ao estoque
      </Link>

      {/* Main card */}
      <Card className={`overflow-hidden ${isSold ? "opacity-70" : ""}`}>
        <div className="flex flex-col lg:flex-row">
          {/* Gallery */}
          <div className="relative lg:w-[42%] shrink-0">
            <ImageGallery images={images} name={vehicle.name} />
            <span className="absolute top-4 left-4 text-[11px] font-bold px-2.5 py-1.5 rounded-lg"
              style={{ backgroundColor: "rgba(0,0,0,0.6)", color: "rgba(255,255,255,0.8)", backdropFilter: "blur(4px)" }}>
              {stockDays}d no estoque
            </span>
            <Chip size="sm" variant="soft" color={sc.chipColor}
              className="absolute top-4 right-4 backdrop-blur-sm font-bold">
              {sc.label}
            </Chip>
          </div>

          {/* Info */}
          <div className="flex-1 p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[10px] font-black tracking-widest uppercase" style={{ color: MUTED }}>{vehicle.brand}</p>
                  {vehicle.category && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded" style={{ backgroundColor: "rgba(93,135,255,0.15)", color: ACCENT }}>
                      {vehicle.category}
                    </span>
                  )}
                  {vehicle.isPremium && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1"
                      style={{ backgroundColor: "rgba(255,174,31,0.15)", color: YELLOW }}>
                      <Star className="w-2.5 h-2.5" />PREMIUM
                    </span>
                  )}
                </div>
                <h1 className="text-[28px] font-black leading-tight mt-1" style={{ color: TEXT }}>{vehicle.name}</h1>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
                {[
                  ["Ano",           vehicle.year.toString()],
                  ["Quilometragem", formatKm(vehicle.km)],
                  ["Câmbio",        vehicle.transmission],
                  ["Combustível",   vehicle.fuel],
                  ["Portas",        `${vehicle.doors} portas`],
                  ...(vehicle.color ? [["Cor", vehicle.color]] : []),
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[9px] font-bold uppercase tracking-wide" style={{ color: MUTED }}>{label}</p>
                    <p className="text-[13px] font-semibold mt-0.5" style={{ color: TEXT }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Optionals */}
              {(vehicle.optionals?.length ?? 0) > 0 && (
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wide mb-2" style={{ color: MUTED }}>Opcionais</p>
                  <div className="flex flex-wrap gap-1.5">
                    {vehicle.optionals.map((opt) => (
                      <span key={opt} className="text-[10px] font-medium px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: "rgba(93,135,255,0.1)", color: ACCENT, border: "1px solid rgba(93,135,255,0.2)" }}>
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: "20px" }}>
              <p className="text-[10px] font-black tracking-widest uppercase mb-1.5" style={{ color: MUTED }}>Preço de tabela</p>
              <p className="text-[36px] font-black tabular-nums" style={{ color: TEXT }}>{formatCurrency(vehicle.tablePrice)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Desconto + Admin */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-6 flex flex-col gap-5"
          style={{ background: "linear-gradient(135deg, #0f7a5a 0%, #0aad8c 100%)", boxShadow: "0 8px 24px rgba(13,222,185,0.2)" }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.6)" }}>Desconto liberado</p>
              <p className="text-[13px] font-medium mt-0.5" style={{ color: "rgba(255,255,255,0.8)" }}>Preço mínimo de venda</p>
            </div>
            <div className="rounded-xl p-2 shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
              <Tag className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-[44px] font-black tracking-tight tabular-nums text-white">{formatCurrency(vehicle.minPrice)}</p>
          <p className="text-[12px] leading-relaxed" style={{ borderTop: "1px solid rgba(255,255,255,0.2)", paddingTop: "16px", color: "rgba(255,255,255,0.7)" }}>
            Tabela <span className="font-bold text-white">{formatCurrency(vehicle.tablePrice)}</span>
            {" · "}até <span className="font-bold text-white">{formatCurrency(discount)}</span> de desconto.
          </p>
        </div>

        <Card className="p-6 flex flex-col gap-5">
          <p className="text-[10px] font-black tracking-widest uppercase" style={{ color: MUTED }}>Visão do administrador</p>
          <div className="grid grid-cols-3 gap-3">
            <AdminCol label="Desconto" value={formatCurrency(discount)} valueColor={WARN} sub="Tabela − Mínimo" />
            <AdminCol label="Custo" value={hasCost ? formatCurrency(vehicle.cost) : "—"} valueColor={hasCost ? TEXT : MUTED} />
            <AdminCol label="Lucro mín." value={hasCost ? formatCurrency(profitAtMin) : "—"}
              valueColor={hasCost ? (profitAtMin >= 0 ? SUCCESS : DANGER) : MUTED} sub="Mínimo − Custo" />
          </div>
          <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: "16px" }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-black tracking-widest uppercase mb-1" style={{ color: MUTED }}>Lucro na tabela</p>
                <p className="text-[28px] font-black tabular-nums" style={{ color: hasCost ? SUCCESS : MUTED }}>
                  {hasCost ? formatCurrency(profit) : "—"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black tracking-widest uppercase mb-1" style={{ color: MUTED }}>Giro</p>
                <p className="text-[18px] font-black tabular-nums" style={{ color: stockDays >= 90 ? DANGER : stockDays >= 60 ? WARN : SUCCESS }}>
                  {stockDays}d
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <Card className="p-5">
        <p className="text-[10px] font-black tracking-widest uppercase mb-4" style={{ color: MUTED }}>Ações</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onPress={() => setShowEditMargin(true)} className="font-semibold">
            <Tag className="w-4 h-4" />
            Editar margem
          </Button>
          <Button variant="outline" size="sm" onPress={() => setShowEditCar(true)} className="font-semibold">
            <Pencil className="w-4 h-4" />
            Editar carro / foto
          </Button>
          <div className="flex-1 hidden sm:block" />
          {!isSold && (
            <Button variant="primary" size="sm" onPress={() => setShowConfirmSold(true)}
              className="font-semibold bg-[#13deb9]! hover:bg-[#0dc4a7]!">
              <BadgeCheck className="w-4 h-4" />
              Marcar como vendido
            </Button>
          )}
          <Button variant="danger-soft" size="sm" onPress={() => setShowConfirmDelete(true)} className="font-semibold">
            <Trash2 className="w-4 h-4" />
            Remover carro
          </Button>
        </div>
      </Card>

      {/* Modals */}
      <Modal open={showEditMargin} onClose={() => setShowEditMargin(false)} title="Editar margem">
        <EditMarginModal vehicle={vehicle} onSave={handleSaveMargin} onClose={() => setShowEditMargin(false)} />
      </Modal>
      <Modal open={showEditCar} onClose={() => setShowEditCar(false)} title="Editar carro / foto">
        <EditCarModal vehicle={vehicle} onSave={handleSaveCar} onClose={() => setShowEditCar(false)} />
      </Modal>
      <ConfirmModal open={showConfirmSold} onClose={() => setShowConfirmSold(false)} onConfirm={handleMarkSold}
        title="Marcar como vendido"
        description={`Tem certeza que deseja marcar "${vehicle.brand} ${vehicle.name}" como vendido?`}
        confirmLabel="Sim, marcar vendido" />
      <ConfirmModal open={showConfirmDelete} onClose={() => setShowConfirmDelete(false)} onConfirm={handleDelete}
        title="Remover veículo"
        description={`Esta ação não pode ser desfeita. O veículo "${vehicle.brand} ${vehicle.name}" será removido permanentemente.`}
        confirmLabel="Sim, remover" danger />
    </div>
  );
}
