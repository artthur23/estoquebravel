export type VehicleStatus = "disponivel" | "vendido" | "reservado" | "em_preparacao";

export type Vehicle = {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  km: number;
  color: string;
  category: string;
  transmission: string;
  fuel: string;
  doors: number;
  optionals: string[];
  isPremium: boolean;
  images: string[];
  imageUrl: string;
  tablePrice: number;
  minPrice: number;
  cost: number;
  status: VehicleStatus;
  createdAt: string;
  acquiredAt: string;
  soldAt?: string;
};
