import api from './client';

export interface Product {
  id: number;
  barcode: string;
  name: string;
  category: string;
  presentation: string | null;
  unitOfMeasure: string;
  price: number;
  cost: number;
  stock: number;
  stockMin: number;
  imageUrl: string | null;
  lotNumber: string | null;
  expirationDate: string | null;
  sellableByWeight: boolean;
  active: boolean;
}

export interface ProductFormData {
  barcode: string;
  name: string;
  category: string;
  presentation?: string;
  unitOfMeasure?: string;
  price: number;
  cost: number;
  stock?: number;
  stockMin?: number;
  imageUrl?: string;
  lotNumber?: string;
  expirationDate?: string;
  sellableByWeight?: boolean;
}

export const productsApi = {
  getAll: (search?: string) =>
    api.get<Product[]>('/products', { params: { search } }).then((r) => r.data),

  getById: (id: number) =>
    api.get<Product>(`/products/${id}`).then((r) => r.data),

  getByBarcode: (barcode: string) =>
    api.get<Product>(`/products/barcode/${barcode}`).then((r) => r.data),

  create: (data: ProductFormData) =>
    api.post<Product>('/products', data).then((r) => r.data),

  update: (id: number, data: Partial<ProductFormData>) =>
    api.put<Product>(`/products/${id}`, data).then((r) => r.data),

  remove: (id: number) =>
    api.delete(`/products/${id}`).then((r) => r.data),

  getLowStock: () =>
    api.get<Product[]>('/products/low-stock').then((r) => r.data),
};
