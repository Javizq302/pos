import api from './client';

export interface Settings {
  id: number;
  businessName: string;
  address: string | null;
  phone: string | null;
  rnc: string | null;
  logoUrl: string | null;
  primaryColor: string;
  receiptFooter: string;
  currencySymbol: string;
  updatedAt: string;
}

export interface UpdateSettingsData {
  businessName?: string;
  address?: string;
  phone?: string;
  rnc?: string;
  logoUrl?: string;
  primaryColor?: string;
  receiptFooter?: string;
  currencySymbol?: string;
}

export const settingsApi = {
  get: () =>
    api.get<Settings>('/settings').then((r) => r.data),

  update: (data: UpdateSettingsData) =>
    api.put<Settings>('/settings', data).then((r) => r.data),
};
