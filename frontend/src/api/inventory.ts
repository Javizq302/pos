import api from './client';
import { Product } from './products';
import { Supplier } from './suppliers';

export interface StockEntryItem {
  id: number;
  productId: number;
  quantity: number;
  unitCost: number;
  product: Product;
}

export interface StockEntry {
  id: number;
  supplierId: number | null;
  date: string;
  userId: number;
  totalCost: number;
  notes: string | null;
  items: StockEntryItem[];
  supplier: Supplier | null;
  user: { username: string };
}

export interface StockEntryFormData {
  supplierId?: number;
  totalCost: number;
  notes?: string;
  items: { productId: number; quantity: number; unitCost: number }[];
}

export interface StockAdjustment {
  id: number;
  productId: number;
  type: string;
  quantity: number;
  reason: string | null;
  userId: number;
  date: string;
  product: Product;
  user: { username: string };
}

export interface AdjustmentFormData {
  productId: number;
  type: 'MERMA' | 'ROTURA' | 'CONTEO_FISICO' | 'VENCIMIENTO' | 'OTRO';
  quantity: number;
  reason?: string;
}

export const inventoryApi = {
  getEntries: () =>
    api.get<StockEntry[]>('/inventory/entries').then((r) => r.data),

  createEntry: (data: StockEntryFormData) =>
    api.post<StockEntry>('/inventory/entries', data).then((r) => r.data),

  getAdjustments: () =>
    api.get<StockAdjustment[]>('/inventory/adjustments').then((r) => r.data),

  createAdjustment: (data: AdjustmentFormData) =>
    api.post<StockAdjustment>('/inventory/adjustments', data).then((r) => r.data),
};
