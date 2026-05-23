import { useState, useEffect, FormEvent } from 'react';
import { toast } from 'sonner';
import api from '../api/client';

// --- Types ---

interface BackofficeSettings {
  businessName: string;
  primaryColor: string;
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

interface BackofficeUser {
  id: number;
  username: string;
  role: 'ADMIN' | 'CAJERO';
  active: boolean;
  createdAt: string;
}

const MODULE_KEYS = [
  'modulePos',
  'moduleDashboard',
  'moduleSuppliers',
  'moduleStockEntries',
  'moduleAdjustments',
  'moduleReportSales',
  'moduleReportInventory',
  'moduleDirectStockEdit',
  'moduleDiscounts',
] as const;

const MODULE_LABELS: Record<(typeof MODULE_KEYS)[number], string> = {
  modulePos: 'Punto de Venta (POS)',
  moduleDashboard: 'Dashboard',
  moduleSuppliers: 'Proveedores',
  moduleStockEntries: 'Entradas de mercancia',
  moduleAdjustments: 'Ajustes de inventario',
  moduleReportSales: 'Reporte de ventas',
  moduleReportInventory: 'Inventario valorizado',
  moduleDirectStockEdit: 'Edición directa de stock en productos',
  moduleDiscounts: 'Descuentos en ventas',
};

const MODULE_DESCRIPTIONS: Record<(typeof MODULE_KEYS)[number], string> = {
  modulePos: 'Pantalla de cobro y ventas rápidas',
  moduleDashboard: 'Resumen de ventas y métricas del día',
  moduleSuppliers: 'Gestión de proveedores',
  moduleStockEntries: 'Registro de mercancía recibida',
  moduleAdjustments: 'Ajustes manuales de inventario',
  moduleReportSales: 'Reportes detallados de ventas',
  moduleReportInventory: 'Valor total del inventario',
  moduleDirectStockEdit: 'Permitir editar stock desde el formulario de producto',
  moduleDiscounts: 'Habilitar descuentos al cobrar',
};

// --- Tab type ---
type Tab = 'settings' | 'users';

/* ─── Icons ─── */
const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const IconLock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const IconSettings = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);
const IconUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconX = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconSave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
);
const IconPalette = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" /><circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" /><circle cx="6.5" cy="12" r="0.5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </svg>
);
const IconGrid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
  </svg>
);

/* ─── Spinner ─── */
const Spinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" style={{ animation: 'bo-spin 0.7s linear infinite' }} />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

  /* ── Login ── */
  .bo-login {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: linear-gradient(135deg, #0a0e27 0%, #0d1435 25%, #111d4a 50%, #0d1435 75%, #0a0e27 100%);
    position: relative;
    overflow: hidden;
  }

  .bo-login::before, .bo-login::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.2;
    animation: bo-float 8s ease-in-out infinite;
  }

  .bo-login::before {
    width: 350px; height: 350px;
    background: #3b82f6;
    top: -100px; right: -80px;
  }

  .bo-login::after {
    width: 300px; height: 300px;
    background: #6366f1;
    bottom: -80px; left: -60px;
    animation-delay: -4s;
  }

  @keyframes bo-float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(25px, -25px) scale(1.04); }
    66% { transform: translate(-15px, 15px) scale(0.96); }
  }

  .bo-login-card {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 400px;
    margin: 0 16px;
    background: rgba(15, 23, 60, 0.6);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(99, 102, 241, 0.15);
    border-radius: 20px;
    padding: 44px 36px;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.04), 0 25px 50px rgba(0,0,0,0.4);
    animation: bo-card-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(20px);
  }

  .bo-login-card::before {
    content: '';
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 50%;
    height: 2px;
    background: linear-gradient(90deg, transparent, #6366f1, transparent);
    border-radius: 2px;
  }

  @keyframes bo-card-in { to { opacity: 1; transform: translateY(0); } }

  .bo-login-icon {
    width: 52px; height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
  }

  .bo-login-icon svg { width: 24px; height: 24px; color: white; }

  .bo-login-title {
    color: #fff;
    font-size: 1.375rem;
    font-weight: 700;
    text-align: center;
    margin-bottom: 4px;
    letter-spacing: -0.02em;
  }

  .bo-login-sub {
    color: rgba(148, 163, 198, 0.7);
    font-size: 0.8125rem;
    text-align: center;
    margin-bottom: 32px;
  }

  .bo-login-label {
    display: block;
    font-size: 0.6875rem;
    font-weight: 600;
    color: rgba(148, 163, 198, 0.6);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: 8px;
  }

  .bo-login-input-wrap {
    position: relative;
    margin-bottom: 20px;
  }

  .bo-login-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: rgba(148, 163, 198, 0.35);
    pointer-events: none;
  }

  .bo-login-input-icon svg { width: 16px; height: 16px; }

  .bo-login-input {
    width: 100%;
    padding: 13px 14px 13px 44px;
    background: rgba(10, 14, 39, 0.5);
    border: 1px solid rgba(99, 102, 241, 0.15);
    border-radius: 10px;
    color: #e2e8f0;
    font-size: 0.9375rem;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: all 0.3s ease;
    box-sizing: border-box;
  }

  .bo-login-input::placeholder { color: rgba(148, 163, 198, 0.25); }

  .bo-login-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
  }

  .bo-login-btn {
    width: 100%;
    padding: 13px;
    border: none;
    border-radius: 10px;
    font-size: 0.9375rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
    transition: all 0.3s ease;
  }

  .bo-login-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(99, 102, 241, 0.4);
  }

  .bo-login-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  /* ── Main Panel ── */
  .bo {
    min-height: 100vh;
    background: #0b0f1e;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #e2e8f0;
    animation: bo-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes bo-enter { to { opacity: 1; } }
  @keyframes bo-spin { to { transform: rotate(360deg); transform-origin: center; } }

  .bo-inner {
    max-width: 720px;
    margin: 0 auto;
    padding: 40px 32px;
  }

  .bo-header {
    margin-bottom: 32px;
  }

  .bo-header h1 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.025em;
    margin: 0 0 4px;
  }

  .bo-header-sub {
    font-size: 0.8125rem;
    color: #64748b;
  }

  /* ── Tabs ── */
  .bo-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 28px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    padding: 4px;
  }

  .bo-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: 8px;
    border: none;
    font-size: 0.8125rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.25s ease;
  }

  .bo-tab svg { width: 15px; height: 15px; }

  .bo-tab.active {
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    color: white;
    box-shadow: 0 2px 12px rgba(99, 102, 241, 0.3);
  }

  .bo-tab:not(.active) {
    background: transparent;
    color: #64748b;
  }

  .bo-tab:not(.active):hover {
    color: #94a3b8;
    background: rgba(255,255,255,0.03);
  }

  /* ── Section Cards ── */
  .bo-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
    animation: bo-card-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(10px);
  }

  .bo-card:nth-child(1) { animation-delay: 0.05s; }
  .bo-card:nth-child(2) { animation-delay: 0.1s; }
  .bo-card:nth-child(3) { animation-delay: 0.15s; }

  @keyframes bo-card-up { to { opacity: 1; transform: translateY(0); } }

  .bo-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .bo-card-icon {
    width: 34px; height: 34px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .bo-card-icon svg { width: 16px; height: 16px; }

  .bo-card-icon.indigo { background: rgba(99, 102, 241, 0.15); color: #818cf8; }
  .bo-card-icon.blue { background: rgba(59, 130, 246, 0.15); color: #60a5fa; }

  .bo-card-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #e2e8f0;
  }

  /* ── Form elements ── */
  .bo-grid { display: grid; gap: 16px; }
  .bo-grid-2 { grid-template-columns: 1fr 1fr; }

  .bo-group { display: flex; flex-direction: column; }

  .bo-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 6px;
  }

  .bo-input {
    width: 100%;
    padding: 10px 14px;
    background: rgba(10, 14, 39, 0.6);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px;
    font-size: 0.875rem;
    font-family: 'Inter', sans-serif;
    color: #e2e8f0;
    outline: none;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }

  .bo-input::placeholder { color: rgba(148, 163, 198, 0.3); }

  .bo-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
  }

  .bo-input.sm { max-width: 160px; }
  .bo-input.mono { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 0.8125rem; }

  select.bo-input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  .bo-color-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .bo-color-swatch {
    width: 42px; height: 38px;
    border-radius: 8px;
    border: 2px solid rgba(255,255,255,0.1);
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.2s;
  }

  .bo-color-swatch:hover { border-color: rgba(255,255,255,0.2); }

  /* ── Module Toggles ── */
  .bo-module-base {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .bo-module-base-label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #94a3b8;
  }

  .bo-module-base-note {
    font-size: 0.6875rem;
    color: #475569;
    margin-top: 2px;
  }

  .bo-module-badge {
    font-size: 0.6875rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 20px;
    background: rgba(34, 197, 94, 0.1);
    color: #4ade80;
  }

  .bo-module-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .bo-module-row:last-child { border-bottom: none; }

  .bo-module-name {
    font-size: 0.875rem;
    font-weight: 500;
    color: #e2e8f0;
  }

  .bo-module-desc {
    font-size: 0.6875rem;
    color: #475569;
    margin-top: 2px;
  }

  /* ── Toggle switch ── */
  .bo-toggle {
    position: relative;
    width: 44px;
    height: 24px;
    border-radius: 24px;
    border: none;
    padding: 0;
    outline: none;
    cursor: pointer;
    transition: background 0.3s ease;
    flex-shrink: 0;
    -webkit-appearance: none;
    appearance: none;
  }

  .bo-toggle.on { background: #22c55e; }
  .bo-toggle.off { background: rgba(255,255,255,0.08); }

  .bo-toggle-knob {
    position: absolute;
    top: 3px;
    left: 0;
    width: 18px; height: 18px;
    border-radius: 50%;
    background: white;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    pointer-events: none;
  }

  .bo-toggle.on .bo-toggle-knob { transform: translateX(23px); }
  .bo-toggle.off .bo-toggle-knob { transform: translateX(3px); }

  /* ── Submit button ── */
  .bo-submit {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 28px;
    border: none;
    border-radius: 10px;
    font-size: 0.875rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    box-shadow: 0 4px 14px rgba(99, 102, 241, 0.25);
    transition: all 0.25s ease;
    margin-top: 8px;
  }

  .bo-submit svg { width: 16px; height: 16px; }

  .bo-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.35);
  }

  .bo-submit:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

  /* ── Users Tab ── */
  .bo-users-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .bo-users-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #e2e8f0;
  }

  .bo-users-add {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: none;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    box-shadow: 0 2px 10px rgba(99, 102, 241, 0.2);
    transition: all 0.2s ease;
  }

  .bo-users-add svg { width: 14px; height: 14px; }
  .bo-users-add:hover { box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3); }

  /* ── User form card ── */
  .bo-user-form {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(99, 102, 241, 0.15);
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
    animation: bo-card-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(-8px);
  }

  .bo-user-form-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .bo-user-form-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #e2e8f0;
  }

  .bo-user-form-close {
    width: 30px; height: 30px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }

  .bo-user-form-close svg { width: 16px; height: 16px; }
  .bo-user-form-close:hover { background: rgba(255,255,255,0.05); color: #94a3b8; }

  .bo-user-form-actions { display: flex; gap: 10px; margin-top: 4px; }

  .bo-user-form-submit {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, #4f46e5, #6366f1);
    transition: all 0.2s ease;
  }

  .bo-user-form-submit svg { width: 14px; height: 14px; }

  .bo-user-form-cancel {
    display: inline-flex;
    align-items: center;
    padding: 10px 18px;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    color: #64748b;
    cursor: pointer;
    background: transparent;
    transition: all 0.2s;
  }

  .bo-user-form-cancel:hover { border-color: rgba(255,255,255,0.15); color: #94a3b8; }

  /* ── Users Table ── */
  .bo-users-table-wrap {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    overflow: hidden;
  }

  .bo-users-table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }

  .bo-users-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .bo-users-table th.center { text-align: center; }

  .bo-users-table td {
    padding: 14px 16px;
    color: #94a3b8;
    border-bottom: 1px solid rgba(255,255,255,0.03);
    vertical-align: middle;
  }

  .bo-users-table td.center { text-align: center; }
  .bo-users-table tbody tr:last-child td { border-bottom: none; }
  .bo-users-table tbody tr { transition: background 0.15s; }
  .bo-users-table tbody tr:hover { background: rgba(255,255,255,0.02); }

  .bo-user-name { font-weight: 600; color: #e2e8f0; }

  .bo-role-badge {
    display: inline-flex;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 0.6875rem;
    font-weight: 600;
  }

  .bo-role-badge.admin { background: rgba(99, 102, 241, 0.15); color: #818cf8; }
  .bo-role-badge.cajero { background: rgba(255,255,255,0.05); color: #64748b; }

  .bo-edit-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px; height: 30px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #475569;
    cursor: pointer;
    transition: all 0.2s;
  }

  .bo-edit-btn svg { width: 14px; height: 14px; }
  .bo-edit-btn:hover { background: rgba(99, 102, 241, 0.1); color: #818cf8; }

  /* ── Small toggle for users ── */
  .bo-toggle-sm {
    position: relative;
    width: 38px; height: 20px;
    border-radius: 20px;
    border: none;
    padding: 0;
    outline: none;
    cursor: pointer;
    transition: background 0.3s ease;
    flex-shrink: 0;
    -webkit-appearance: none;
    appearance: none;
  }

  .bo-toggle-sm.on { background: #22c55e; }
  .bo-toggle-sm.off { background: rgba(255,255,255,0.08); }

  .bo-toggle-sm-knob {
    position: absolute;
    top: 2px;
    left: 0;
    width: 16px; height: 16px;
    border-radius: 50%;
    background: white;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    pointer-events: none;
  }

  .bo-toggle-sm.on .bo-toggle-sm-knob { transform: translateX(20px); }
  .bo-toggle-sm.off .bo-toggle-sm-knob { transform: translateX(2px); }

  @media (max-width: 640px) {
    .bo-inner { padding: 24px 16px; }
    .bo-grid-2 { grid-template-columns: 1fr; }
  }
`;

export default function BackofficePage() {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<BackofficeSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Users state
  const [users, setUsers] = useState<BackofficeUser[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<BackofficeUser | null>(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'CAJERO' as string });

  const headers = { 'x-backoffice-token': token || '' };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/backoffice/login', { password });
      setToken(data.backoffice_token);
      const res = await api.get('/backoffice/settings', {
        headers: { 'x-backoffice-token': data.backoffice_token },
      });
      setSettings(res.data);
    } catch {
      toast.error('Contraseña incorrecta');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users when tab changes
  useEffect(() => {
    if (token && activeTab === 'users') {
      fetchUsers();
    }
  }, [token, activeTab]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/backoffice/users', { headers });
      setUsers(data);
    } catch {
      toast.error('Error al cargar usuarios');
    }
  };

  // --- Settings handlers ---

  const handleToggle = (key: (typeof MODULE_KEYS)[number]) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleBrandingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!settings) return;
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSaveSettings = async () => {
    if (!token || !settings) return;
    setSaving(true);
    try {
      await api.put('/backoffice/settings', settings, { headers });
      toast.success('Configuracion actualizada');
    } catch {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  // --- User handlers ---

  const openNewUser = () => {
    setEditingUser(null);
    setUserForm({ username: '', password: '', role: 'CAJERO' });
    setShowUserForm(true);
  };

  const openEditUser = (user: BackofficeUser) => {
    setEditingUser(user);
    setUserForm({ username: user.username, password: '', role: user.role });
    setShowUserForm(true);
  };

  const handleUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const payload: any = { username: userForm.username, role: userForm.role };
        if (userForm.password) payload.password = userForm.password;
        await api.put(`/backoffice/users/${editingUser.id}`, payload, { headers });
        toast.success('Usuario actualizado');
      } else {
        await api.post('/backoffice/users', userForm, { headers });
        toast.success('Usuario creado');
      }
      setShowUserForm(false);
      fetchUsers();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al guardar usuario');
    }
  };

  const toggleUserActive = async (user: BackofficeUser) => {
    try {
      await api.put(`/backoffice/users/${user.id}`, { active: !user.active }, { headers });
      toast.success(user.active ? 'Usuario desactivado' : 'Usuario activado');
      fetchUsers();
    } catch {
      toast.error('Error al actualizar usuario');
    }
  };

  // --- Login screen ---

  if (!token) {
    return (
      <>
        <style>{styles}</style>
        <div className="bo-login">
          <form onSubmit={handleLogin} className="bo-login-card" autoComplete="off">
            <div className="bo-login-icon"><IconShield /></div>
            <h1 className="bo-login-title">Backoffice</h1>
            <p className="bo-login-sub">Acceso restringido · Ingresa la contraseña maestra</p>

            <label className="bo-login-label">Contraseña</label>
            <div className="bo-login-input-wrap">
              <span className="bo-login-input-icon"><IconLock /></span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña maestra"
                className="bo-login-input"
                autoFocus
                required
              />
            </div>

            <button type="submit" disabled={loading} className="bo-login-btn">
              {loading ? 'Verificando...' : 'Acceder'}
            </button>
          </form>
        </div>
      </>
    );
  }

  // --- Main backoffice ---

  return (
    <>
      <style>{styles}</style>
      <div className="bo">
        <div className="bo-inner">
          <div className="bo-header">
            <h1>Backoffice</h1>
            <div className="bo-header-sub">Configuración de la instalación</div>
          </div>

          {/* ── Tabs ── */}
          <div className="bo-tabs">
            <button
              onClick={() => setActiveTab('settings')}
              className={`bo-tab ${activeTab === 'settings' ? 'active' : ''}`}
            >
              <IconSettings /> Configuración
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`bo-tab ${activeTab === 'users' ? 'active' : ''}`}
            >
              <IconUsers /> Usuarios
            </button>
          </div>

          {/* ── Settings Tab ── */}
          {activeTab === 'settings' && (
            <>
              {/* Branding */}
              <div className="bo-card">
                <div className="bo-card-header">
                  <div className="bo-card-icon indigo"><IconPalette /></div>
                  <span className="bo-card-title">Branding</span>
                </div>
                <div className="bo-grid" style={{ gap: 16 }}>
                  <div className="bo-group">
                    <label className="bo-label">Nombre del negocio</label>
                    <input
                      name="businessName"
                      value={settings?.businessName || ''}
                      onChange={handleBrandingChange}
                      className="bo-input"
                    />
                  </div>
                  <div className="bo-group">
                    <label className="bo-label">Color principal</label>
                    <div className="bo-color-wrap">
                      <input
                        name="primaryColor"
                        type="color"
                        value={settings?.primaryColor || '#1E40AF'}
                        onChange={handleBrandingChange}
                        className="bo-color-swatch"
                      />
                      <input
                        name="primaryColor"
                        value={settings?.primaryColor || ''}
                        onChange={handleBrandingChange}
                        placeholder="#1E40AF"
                        className="bo-input mono"
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>
                  <div className="bo-group">
                    <label className="bo-label">Símbolo de moneda</label>
                    <input
                      name="currencySymbol"
                      value={settings?.currencySymbol || ''}
                      onChange={handleBrandingChange}
                      className="bo-input sm"
                    />
                  </div>
                </div>
              </div>

              {/* Modules */}
              <div className="bo-card">
                <div className="bo-card-header">
                  <div className="bo-card-icon blue"><IconGrid /></div>
                  <span className="bo-card-title">Módulos</span>
                </div>

                <div className="bo-module-base">
                  <div>
                    <div className="bo-module-base-label">Productos (Catálogo)</div>
                    <div className="bo-module-base-note">Módulo base, siempre activo</div>
                  </div>
                  <span className="bo-module-badge">Activo</span>
                </div>

                {MODULE_KEYS.map((key) => (
                  <div key={key} className="bo-module-row">
                    <div>
                      <div className="bo-module-name">{MODULE_LABELS[key]}</div>
                      <div className="bo-module-desc">{MODULE_DESCRIPTIONS[key]}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(key)}
                      className={`bo-toggle ${settings?.[key] ? 'on' : 'off'}`}
                    >
                      <span className="bo-toggle-knob" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSaveSettings}
                disabled={saving}
                className="bo-submit"
              >
                {saving ? <Spinner /> : <IconSave />}
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </>
          )}

          {/* ── Users Tab ── */}
          {activeTab === 'users' && (
            <>
              <div className="bo-users-header">
                <span className="bo-users-title">Usuarios del sistema</span>
                <button onClick={openNewUser} className="bo-users-add">
                  <IconPlus /> Nuevo usuario
                </button>
              </div>

              {/* User form */}
              {showUserForm && (
                <form onSubmit={handleUserSubmit} className="bo-user-form">
                  <div className="bo-user-form-header">
                    <span className="bo-user-form-title">
                      {editingUser ? 'Editar usuario' : 'Nuevo usuario'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowUserForm(false)}
                      className="bo-user-form-close"
                    >
                      <IconX />
                    </button>
                  </div>

                  <div className="bo-grid bo-grid-2" style={{ marginBottom: 16 }}>
                    <div className="bo-group">
                      <label className="bo-label">Usuario</label>
                      <input
                        value={userForm.username}
                        onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                        className="bo-input"
                        required
                        minLength={3}
                        autoFocus
                      />
                    </div>
                    <div className="bo-group">
                      <label className="bo-label">
                        {editingUser ? 'Nueva contraseña (vacío = sin cambio)' : 'Contraseña'}
                      </label>
                      <input
                        type="password"
                        value={userForm.password}
                        onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                        className="bo-input"
                        required={!editingUser}
                        minLength={4}
                      />
                    </div>
                  </div>
                  <div className="bo-group" style={{ marginBottom: 20 }}>
                    <label className="bo-label">Rol</label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="bo-input"
                      style={{ maxWidth: 220 }}
                    >
                      <option value="CAJERO">Cajero</option>
                      <option value="ADMIN">Administrador</option>
                    </select>
                  </div>

                  <div className="bo-user-form-actions">
                    <button type="submit" className="bo-user-form-submit">
                      <IconSave />
                      {editingUser ? 'Actualizar' : 'Crear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUserForm(false)}
                      className="bo-user-form-cancel"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              {/* Users table */}
              <div className="bo-users-table-wrap">
                <table className="bo-users-table">
                  <thead>
                    <tr>
                      <th>Usuario</th>
                      <th>Rol</th>
                      <th className="center">Estado</th>
                      <th className="center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td><span className="bo-user-name">{user.username}</span></td>
                        <td>
                          <span className={`bo-role-badge ${user.role === 'ADMIN' ? 'admin' : 'cajero'}`}>
                            {user.role === 'ADMIN' ? 'Administrador' : 'Cajero'}
                          </span>
                        </td>
                        <td className="center">
                          <button
                            type="button"
                            onClick={() => toggleUserActive(user)}
                            className={`bo-toggle-sm ${user.active ? 'on' : 'off'}`}
                          >
                            <span className="bo-toggle-sm-knob" />
                          </button>
                        </td>
                        <td className="center">
                          <button
                            onClick={() => openEditUser(user)}
                            className="bo-edit-btn"
                            title="Editar"
                          >
                            <IconEdit />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
