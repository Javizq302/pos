import api from './client';

export interface Supplier {
  id: number;
  name: string;
  phone: string | null;
  notes: string | null;
}

export interface SupplierFormData {
  name: string;
  phone?: string;
  notes?: string;
}

export const suppliersApi = {
  getAll: () =>
    api.get<Supplier[]>('/suppliers').then((r) => r.data),

  create: (data: SupplierFormData) =>
    api.post<Supplier>('/suppliers', data).then((r) => r.data),

  update: (id: number, data: Partial<SupplierFormData>) =>
    api.put<Supplier>(`/suppliers/${id}`, data).then((r) => r.data),

  remove: (id: number) =>
    api.delete(`/suppliers/${id}`).then((r) => r.data),
};
