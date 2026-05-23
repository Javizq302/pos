import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { productsApi, Product } from '../api/products';
import { salesApi, CreateSalePayload, SalePayment } from '../api/sales';
import { cashRegisterApi, CashSession } from '../api/cash-register';
import { useSettingsStore } from '../stores/settings.store';
import { useAuthStore } from '../stores/auth.store';
import CashRegisterModal from '../components/CashRegisterModal';
import PaymentModal from '../components/PaymentModal';
import ConfirmModal from '../components/ConfirmModal';

interface CartItem {
  product: Product;
  quantity: number;
  lineDiscount: number;
}

/* ─── Inline SVG Icons ─── */
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconUser = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const IconLogout = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const IconCash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconBarcode = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <line x1="6" y1="8" x2="6" y2="16" />
    <line x1="9" y1="8" x2="9" y2="16" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <line x1="15" y1="8" x2="15" y2="16" />
    <line x1="18" y1="8" x2="18" y2="16" />
  </svg>
);

const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const IconCart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .pos {
    height: 100vh;
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f8fafc;
    color: #1e293b;
  }

  /* ── Top Bar ── */
  .pos-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    height: 56px;
    background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
    color: white;
    flex-shrink: 0;
    position: relative;
    z-index: 20;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
  }

  .pos-topbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .pos-brand {
    font-size: 1.0625rem;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .pos-topbar-sep {
    width: 1px;
    height: 20px;
    background: rgba(255, 255, 255, 0.2);
  }

  .pos-topbar-user {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8125rem;
    opacity: 0.85;
    font-weight: 500;
  }

  .pos-topbar-user svg {
    width: 15px;
    height: 15px;
    opacity: 0.7;
  }

  .pos-topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .pos-topbar-status {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.75rem;
    opacity: 0.75;
    font-weight: 500;
  }

  .pos-topbar-status svg {
    width: 14px;
    height: 14px;
  }

  .pos-topbar-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.1);
    color: white;
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
    backdrop-filter: blur(8px);
  }

  .pos-topbar-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
  }

  .pos-topbar-btn svg {
    width: 15px;
    height: 15px;
  }

  .pos-topbar-btn.ghost {
    border-color: transparent;
    background: transparent;
  }

  .pos-topbar-btn.ghost:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  /* ── Main Layout ── */
  .pos-main {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── Cart Area ── */
  .pos-cart-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 24px 28px;
    overflow: hidden;
  }

  /* ── Search Bar ── */
  .pos-search-wrap {
    position: relative;
    margin-bottom: 20px;
    flex-shrink: 0;
  }

  .pos-search-icon {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    pointer-events: none;
    transition: color 0.2s ease;
  }

  .pos-search-icon svg {
    width: 18px;
    height: 18px;
  }

  .pos-search {
    width: 100%;
    padding: 14px 16px 14px 48px;
    background: #ffffff;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }

  .pos-search::placeholder {
    color: #94a3b8;
  }

  .pos-search:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.1), 0 2px 8px rgba(0, 0, 0, 0.04);
  }

  .pos-search:focus + .pos-search-focus-icon,
  .pos-search:focus ~ .pos-search-icon {
    color: var(--color-primary);
  }

  .pos-search:disabled {
    background: #f1f5f9;
    cursor: not-allowed;
    opacity: 0.6;
  }

  /* ── Empty States ── */
  .pos-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: #94a3b8;
  }

  .pos-empty-icon {
    width: 64px;
    height: 64px;
    border-radius: 16px;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 4px;
  }

  .pos-empty-icon svg {
    width: 28px;
    height: 28px;
    color: #cbd5e1;
  }

  .pos-empty-text {
    font-size: 0.9375rem;
    font-weight: 500;
    color: #94a3b8;
  }

  .pos-empty-hint {
    font-size: 0.75rem;
    color: #cbd5e1;
  }

  /* ── Cart Table ── */
  .pos-cart-scroll {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .pos-cart-scroll::-webkit-scrollbar {
    width: 4px;
  }

  .pos-cart-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .pos-cart-scroll::-webkit-scrollbar-thumb {
    background: #e2e8f0;
    border-radius: 4px;
  }

  .pos-table {
    width: 100%;
    border-collapse: collapse;
  }

  .pos-table thead {
    position: sticky;
    top: 0;
    z-index: 5;
    background: #f8fafc;
  }

  .pos-table th {
    padding: 10px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    border-bottom: 1px solid #e2e8f0;
  }

  .pos-table th.center { text-align: center; }
  .pos-table th.right { text-align: right; }

  .pos-table td {
    padding: 14px 16px;
    font-size: 0.875rem;
    color: #475569;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
  }

  .pos-table td.center { text-align: center; }
  .pos-table td.right { text-align: right; }

  .pos-table tbody tr {
    transition: background 0.15s ease;
  }

  .pos-table tbody tr:hover {
    background: #f8fafc;
  }

  .pos-product-name {
    font-weight: 600;
    color: #1e293b;
    font-size: 0.875rem;
  }

  .pos-product-pres {
    font-size: 0.6875rem;
    color: #94a3b8;
    margin-top: 2px;
  }

  .pos-price {
    font-variant-numeric: tabular-nums;
    color: #64748b;
  }

  .pos-line-total {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: #1e293b;
  }

  /* ── Quantity Stepper ── */
  .pos-qty {
    display: inline-flex;
    align-items: center;
    gap: 0;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    overflow: hidden;
  }

  .pos-qty-btn {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f8fafc;
    border: none;
    color: #475569;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: 'Inter', sans-serif;
  }

  .pos-qty-btn:hover {
    background: #e2e8f0;
    color: #1e293b;
  }

  .pos-qty-btn:active {
    background: #cbd5e1;
  }

  .pos-qty-val {
    width: 34px;
    text-align: center;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #1e293b;
    border-left: 1px solid #e2e8f0;
    border-right: 1px solid #e2e8f0;
    line-height: 30px;
    background: white;
  }

  /* ── Remove Button ── */
  .pos-remove-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #cbd5e1;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .pos-remove-btn svg {
    width: 15px;
    height: 15px;
  }

  .pos-remove-btn:hover {
    background: #fef2f2;
    color: #ef4444;
  }

  /* ── Totals Sidebar ── */
  .pos-sidebar {
    width: 320px;
    border-left: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .pos-sidebar-body {
    flex: 1;
    padding: 28px 24px;
    display: flex;
    flex-direction: column;
  }

  .pos-sidebar-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
  }

  .pos-sidebar-count {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8125rem;
    color: #64748b;
    font-weight: 500;
    margin-bottom: 24px;
  }

  .pos-sidebar-count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    border-radius: 20px;
    background: var(--color-primary-light);
    color: var(--color-primary);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .pos-totals {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
  }

  .pos-total-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0;
    font-size: 0.875rem;
    color: #64748b;
  }

  .pos-total-row span:last-child {
    font-variant-numeric: tabular-nums;
    font-weight: 500;
    color: #334155;
  }

  .pos-discount-input {
    width: 100px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 6px 10px;
    text-align: right;
    font-size: 0.8125rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    transition: all 0.2s ease;
  }

  .pos-discount-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2px rgba(30, 64, 175, 0.1);
  }

  .pos-discount-input:disabled {
    background: #f8fafc;
    opacity: 0.5;
  }

  .pos-total-divider {
    height: 1px;
    background: #e2e8f0;
    margin: 4px 0;
  }

  .pos-total-final {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding: 16px 0 4px;
  }

  .pos-total-final-label {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #1e293b;
  }

  .pos-total-final-value {
    font-size: 1.75rem;
    font-weight: 800;
    color: var(--color-primary);
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }

  /* ── Pay Button ── */
  .pos-pay-wrap {
    padding: 20px 24px;
    border-top: 1px solid #f1f5f9;
  }

  .pos-pay-btn {
    width: 100%;
    padding: 16px 24px;
    border: none;
    border-radius: 12px;
    font-size: 1rem;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
    box-shadow: 0 4px 16px rgba(30, 64, 175, 0.25);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    letter-spacing: 0.01em;
  }

  .pos-pay-btn svg {
    width: 20px;
    height: 20px;
  }

  .pos-pay-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(30, 64, 175, 0.35);
  }

  .pos-pay-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .pos-pay-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    box-shadow: none;
  }

  /* ── Loading State ── */
  .pos-loading {
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', sans-serif;
    color: #94a3b8;
    font-size: 0.875rem;
    gap: 10px;
  }

  .pos-loading-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--color-primary);
    opacity: 0.3;
    animation: pos-dot 1.2s ease-in-out infinite;
  }

  .pos-loading-dot:nth-child(2) { animation-delay: 0.15s; }
  .pos-loading-dot:nth-child(3) { animation-delay: 0.3s; }

  @keyframes pos-dot {
    0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
    40% { opacity: 1; transform: scale(1.1); }
  }

  /* ── Cart item enter animation ── */
  .pos-table tbody tr {
    animation: row-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes row-in {
    from { opacity: 0; transform: translateX(-8px); }
    to { opacity: 1; transform: translateX(0); }
  }
`;

export default function PosPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [globalDiscountStr, setGlobalDiscountStr] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [cashSession, setCashSession] = useState<CashSession | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [showCashModal, setShowCashModal] = useState<'open' | 'close' | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const businessName = useSettingsStore((s) => s.settings?.businessName || 'POS');
  const discountsEnabled = useSettingsStore((s) => s.settings?.moduleDiscounts ?? false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (cashSession) {
      toast.error('Debes cerrar la caja antes de salir');
      return;
    }
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/login');
  };

  // Warn before closing tab with open cash register
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (cashSession) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [cashSession]);

  // Load active cash session
  useEffect(() => {
    cashRegisterApi
      .getActive()
      .then((session) => {
        setCashSession(session);
        if (!session) setShowCashModal('open');
      })
      .catch(() => {})
      .finally(() => setLoadingSession(false));
  }, []);

  // Keep scanner input focused (only when clicking outside other inputs)
  useEffect(() => {
    const refocus = (e?: MouseEvent) => {
      if (showPayment || showCashModal) return;
      const target = e?.target as HTMLElement | undefined;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) return;
      inputRef.current?.focus();
    };
    refocus();
    window.addEventListener('click', refocus as EventListener);
    return () => window.removeEventListener('click', refocus as EventListener);
  }, [showPayment, showCashModal]);

  const globalDiscount = parseFloat(globalDiscountStr) || 0;
  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity - item.lineDiscount,
    0,
  );
  const total = Math.max(0, subtotal - globalDiscount);

  const handleSearch = useCallback(async () => {
    const query = searchValue.trim();
    if (!query) return;

    try {
      // Try barcode first for speed
      const product = await productsApi.getByBarcode(query);
      addToCart(product);
    } catch {
      // Fallback: search by name and take first result
      try {
        const results = await productsApi.getAll(query);
        if (results.length === 1) {
          addToCart(results[0]);
        } else if (results.length > 1) {
          toast.info(`${results.length} resultados. Se agrego el primero.`);
          addToCart(results[0]);
        } else {
          toast.error('Producto no encontrado');
        }
      } catch {
        toast.error('Error buscando producto');
      }
    }
    setSearchValue('');
  }, [searchValue]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { product, quantity: 1, lineDiscount: 0 }];
    });
  };

  const updateQuantity = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity: qty } : item,
        ),
      );
    }
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handlePayment = async (payments: SalePayment[]) => {
    const payload: CreateSalePayload = {
      subtotal,
      discount: globalDiscount,
      total,
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        unitPrice: Number(item.product.price),
        lineDiscount: item.lineDiscount,
        subtotal: Number(item.product.price) * item.quantity - item.lineDiscount,
      })),
      payments,
    };

    try {
      await salesApi.create(payload);
      toast.success('Venta completada');
      setCart([]);
      setGlobalDiscountStr('');
      setShowPayment(false);
    } catch {
      toast.error('Error al procesar venta');
    }
  };

  const handleCashOpen = async (amount: number) => {
    try {
      const session = await cashRegisterApi.open(amount);
      setCashSession(session);
      setShowCashModal(null);
      toast.success('Caja abierta');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al abrir caja');
    }
  };

  const handleCashClose = async (counted: number) => {
    try {
      const session = await cashRegisterApi.close(counted);
      setCashSession(null);
      setShowCashModal(null);
      toast.success(
        `Caja cerrada. Diferencia: ${currency}${Number(session.difference).toFixed(2)}`,
      );
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Error al cerrar caja');
    }
  };

  if (loadingSession) {
    return (
      <>
        <style>{styles}</style>
        <div className="pos-loading">
          <div className="pos-loading-dot" />
          <div className="pos-loading-dot" />
          <div className="pos-loading-dot" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="pos">
        {/* ── Top Bar ── */}
        <div className="pos-topbar">
          <div className="pos-topbar-left">
            <span className="pos-brand">{businessName}</span>
            <div className="pos-topbar-sep" />
            <span className="pos-topbar-user">
              <IconUser />
              {user?.username}
            </span>
          </div>

          <div className="pos-topbar-right">
            {cashSession && (
              <span className="pos-topbar-status">
                <IconClock />
                Caja abierta desde{' '}
                {new Date(cashSession.openedAt).toLocaleTimeString('es-DO', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
            <button
              onClick={() => setShowCashModal(cashSession ? 'close' : 'open')}
              className="pos-topbar-btn"
            >
              <IconCash />
              {cashSession ? 'Cerrar Caja' : 'Abrir Caja'}
            </button>
            <button onClick={handleLogout} className="pos-topbar-btn ghost">
              <IconLogout />
            </button>
          </div>
        </div>

        {/* ── Main Content ── */}
        <div className="pos-main">
          {/* Cart Area */}
          <div className="pos-cart-area">
            {/* Scanner / Search Input */}
            <div className="pos-search-wrap">
              <input
                ref={inputRef}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch();
                }}
                placeholder="Escanear código o buscar producto..."
                className="pos-search"
                disabled={!cashSession}
              />
              <span className="pos-search-icon">
                <IconSearch />
              </span>
            </div>

            {!cashSession ? (
              <div className="pos-empty">
                <div className="pos-empty-icon">
                  <IconCash />
                </div>
                <span className="pos-empty-text">Abre la caja para comenzar a vender</span>
                <span className="pos-empty-hint">Presiona "Abrir Caja" en la barra superior</span>
              </div>
            ) : cart.length === 0 ? (
              <div className="pos-empty">
                <div className="pos-empty-icon">
                  <IconBarcode />
                </div>
                <span className="pos-empty-text">Escanea un producto para comenzar</span>
                <span className="pos-empty-hint">
                  Usa el lector de código de barras o escribe el nombre
                </span>
              </div>
            ) : (
              <div className="pos-cart-scroll">
                <table className="pos-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th className="center" style={{ width: 120 }}>Cant.</th>
                      <th className="right" style={{ width: 110 }}>Precio</th>
                      <th className="right" style={{ width: 110 }}>Subtotal</th>
                      <th style={{ width: 44 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => {
                      const lineTotal =
                        Number(item.product.price) * item.quantity - item.lineDiscount;
                      return (
                        <tr key={item.product.id}>
                          <td>
                            <div className="pos-product-name">{item.product.name}</div>
                            {item.product.presentation && (
                              <div className="pos-product-pres">
                                {item.product.presentation}
                              </div>
                            )}
                          </td>
                          <td className="center">
                            <div className="pos-qty">
                              <button
                                className="pos-qty-btn"
                                onClick={() =>
                                  updateQuantity(item.product.id, item.quantity - 1)
                                }
                              >
                                −
                              </button>
                              <span className="pos-qty-val">{item.quantity}</span>
                              <button
                                className="pos-qty-btn"
                                onClick={() =>
                                  updateQuantity(item.product.id, item.quantity + 1)
                                }
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="right pos-price">
                            {currency}{Number(item.product.price).toFixed(2)}
                          </td>
                          <td className="right pos-line-total">
                            {currency}{lineTotal.toFixed(2)}
                          </td>
                          <td className="center">
                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="pos-remove-btn"
                            >
                              <IconTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Totals Sidebar ── */}
          <div className="pos-sidebar">
            <div className="pos-sidebar-body">
              <div className="pos-sidebar-label">Resumen</div>
              <div className="pos-sidebar-count">
                Artículos
                <span className="pos-sidebar-count-badge">{cart.reduce((s, i) => s + i.quantity, 0)}</span>
              </div>

              <div className="pos-totals">
                <div className="pos-total-row">
                  <span>Subtotal</span>
                  <span>{currency}{subtotal.toFixed(2)}</span>
                </div>
                {discountsEnabled && (
                  <div className="pos-total-row">
                    <span>Descuento</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={globalDiscountStr}
                      onChange={(e) => setGlobalDiscountStr(e.target.value)}
                      className="pos-discount-input"
                      disabled={!cashSession}
                      placeholder="0.00"
                    />
                  </div>
                )}
                <div className="pos-total-divider" />
                <div className="pos-total-final">
                  <span className="pos-total-final-label">Total</span>
                  <span className="pos-total-final-value">
                    {currency}{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pos-pay-wrap">
              <button
                onClick={() => setShowPayment(true)}
                disabled={cart.length === 0 || !cashSession}
                className="pos-pay-btn"
              >
                <IconCheck />
                Cobrar
              </button>
            </div>
          </div>
        </div>

        {/* Modals */}
        {showCashModal && (
          <CashRegisterModal
            mode={showCashModal}
            onConfirm={showCashModal === 'open' ? handleCashOpen : handleCashClose}
            onClose={() => {
              setShowCashModal(null);
            }}
          />
        )}

        {showPayment && (
          <PaymentModal
            total={total}
            currency={currency}
            onConfirm={handlePayment}
            onClose={() => setShowPayment(false)}
          />
        )}

        {showLogoutConfirm && (
          <ConfirmModal
            title="Cerrar sesion"
            message="¿Estas seguro de que deseas cerrar sesion?"
            confirmLabel="Salir"
            onConfirm={confirmLogout}
            onCancel={() => setShowLogoutConfirm(false)}
          />
        )}
      </div>
    </>
  );
}
