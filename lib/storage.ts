import type { Vehicle } from "./types";
import { seedVehicles } from "./seed";

const KEY = "bravel:vehicles";

function get<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function normalizeVehicle(v: Vehicle): Vehicle {
  return {
    ...v,
    color:      v.color      ?? "",
    category:   v.category   ?? "",
    optionals:  v.optionals  ?? [],
    isPremium:  v.isPremium  ?? false,
    images:     v.images     ?? [],
    acquiredAt: v.acquiredAt ?? v.createdAt,
  };
}

export function getVehicles(): Vehicle[] {
  const stored = get<Vehicle[]>(KEY, []);
  if (stored.length === 0) {
    set(KEY, seedVehicles);
    return seedVehicles.map(normalizeVehicle);
  }
  return stored.map(normalizeVehicle);
}

export function getVehicleById(id: string): Vehicle | undefined {
  return getVehicles().find((v) => v.id === id);
}

export function saveVehicles(vehicles: Vehicle[]): void {
  set(KEY, vehicles);
}

export function addVehicle(vehicle: Vehicle): void {
  saveVehicles([...getVehicles(), vehicle]);
}

export function updateVehicle(updated: Vehicle): void {
  saveVehicles(getVehicles().map((v) => (v.id === updated.id ? updated : v)));
}

export function deleteVehicle(id: string): void {
  saveVehicles(getVehicles().filter((v) => v.id !== id));
}
