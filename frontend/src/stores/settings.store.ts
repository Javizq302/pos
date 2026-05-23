import { create } from 'zustand';
import api from '../api/client';

interface Settings {
  businessName: string;
  address: string | null;
  phone: string | null;
  rnc: string | null;
  logoUrl: string | null;
  primaryColor: string;
  receiptFooter: string;
  currencySymbol: string;
  modulePos: boolean;
  moduleDashboard: boolean;
  moduleSuppliers: boolean;
  moduleStockEntries: boolean;
  moduleAdjustments: boolean;
  moduleReportSales: boolean;
  moduleReportInventory: boolean;
  moduleDirectStockEdit: boolean;
  moduleDiscounts: boolean;
}

interface SettingsState {
  settings: Settings | null;
  loaded: boolean;
  fetchSettings: () => Promise<void>;
}

function hexToHoverColor(hex: string): string {
  // Darken by 15%
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - 25);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - 25);
  const b = Math.max(0, (num & 0x0000ff) - 25);
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

function hexToLightColor(hex: string): string {
  // Lighten significantly
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + 180);
  const g = Math.min(255, ((num >> 8) & 0x00ff) + 180);
  const b = Math.min(255, (num & 0x0000ff) + 180);
  return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}

function applyTheme(color: string) {
  document.documentElement.style.setProperty('--color-primary', color);
  document.documentElement.style.setProperty('--color-primary-hover', hexToHoverColor(color));
  document.documentElement.style.setProperty('--color-primary-light', hexToLightColor(color));
}

export const useSettingsStore = create<SettingsState>()((set) => ({
  settings: null,
  loaded: false,
  fetchSettings: async () => {
    try {
      const { data } = await api.get('/settings');
      set({ settings: data, loaded: true });
      applyTheme(data.primaryColor);
      document.title = data.businessName || 'POS System';
    } catch {
      set({ loaded: true });
    }
  },
}));
