import api from './client';
import { Product } from './products';

export interface SalePayment {
  method: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
  amount: number;
}

export interface SaleItemPayload {
  productId: number;
  quantity: number;
  unitPrice: number;
  lineDiscount?: number;
  subtotal: number;
}

export interface CreateSalePayload {
  subtotal: number;
  discount?: number;
  total: number;
  items: SaleItemPayload[];
  payments: SalePayment[];
}

export interface Sale {
  id: number;
  date: string;
  subtotal: number;
  discount: number;
  total: number;
  status: 'ACTIVE' | 'VOIDED';
  items: {
    id: number;
    quantity: number;
    unitPrice: number;
    lineDiscount: number;
    subtotal: number;
    product: Product;
  }[];
  payments: SalePayment[];
  user: { username: string };
}

export const salesApi = {
  create: (data: CreateSalePayload) =>
    api.post<Sale>('/sales', data).then((r) => r.data),

  getAll: (from?: string, to?: string) =>
    api.get<Sale[]>('/sales', { params: { from, to } }).then((r) => r.data),

  getById: (id: number) =>
    api.get<Sale>(`/sales/${id}`).then((r) => r.data),

  void: (id: number) =>
    api.post(`/sales/${id}/void`).then((r) => r.data),
};
