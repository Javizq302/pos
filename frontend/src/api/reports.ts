import api from './client';

export interface SaleReport {
  id: number;
  date: string;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  items: {
    quantity: number;
    unitPrice: number;
    subtotal: number;
    product: { name: string; barcode: string; category: string; cost: number };
  }[];
  payments: { method: string; amount: number }[];
  user: { username: string };
}

export interface TopProduct {
  productId: number;
  _sum: { quantity: number; subtotal: number };
}

export interface InventoryItem {
  id: number;
  name: string;
  barcode: string;
  category: string;
  stock: number;
  stockMin: number;
  cost: number;
  price: number;
}

export const reportsApi = {
  salesByPeriod: (from: string, to: string) =>
    api.get<SaleReport[]>('/reports/sales', { params: { from, to } }).then((r) => r.data),

  topProducts: (from: string, to: string, limit = 10) =>
    api.get<TopProduct[]>('/reports/top-products', { params: { from, to, limit } }).then((r) => r.data),

  inventoryValuation: () =>
    api.get<InventoryItem[]>('/reports/inventory-valuation').then((r) => r.data),
};
