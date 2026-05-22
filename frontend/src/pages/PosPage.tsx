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

export default function PosPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [globalDiscount, setGlobalDiscount] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [cashSession, setCashSession] = useState<CashSession | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [showCashModal, setShowCashModal] = useState<'open' | 'close' | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const businessName = useSettingsStore((s) => s.settings?.businessName || 'POS');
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

  // Keep scanner input focused
  useEffect(() => {
    const refocus = () => {
      if (!showPayment && !showCashModal) inputRef.current?.focus();
    };
    refocus();
    window.addEventListener('click', refocus);
    return () => window.removeEventListener('click', refocus);
  }, [showPayment, showCashModal]);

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
      setGlobalDiscount(0);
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
    return <div className="p-6 text-gray-500">Cargando...</div>;
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Top bar */}
      <div className="bg-primary text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg">{businessName}</span>
          <span className="text-sm opacity-70">|</span>
          <span className="text-sm opacity-80">{user?.username}</span>
        </div>
        <div className="flex items-center gap-4">
          {cashSession && (
            <span className="text-sm opacity-80">
              Caja abierta desde{' '}
              {new Date(cashSession.openedAt).toLocaleTimeString('es-DO', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
          <button
            onClick={() => setShowCashModal(cashSession ? 'close' : 'open')}
            className="bg-white/20 px-3 py-1 rounded text-sm hover:bg-white/30 transition-colors"
          >
            {cashSession ? 'Cerrar Caja' : 'Abrir Caja'}
          </button>
          <button
            onClick={handleLogout}
            className="bg-white/10 px-3 py-1 rounded text-sm hover:bg-white/20 transition-colors"
          >
            Cerrar sesion
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Cart area */}
        <div className="flex-1 flex flex-col p-4">
          {/* Scanner input */}
          <input
            ref={inputRef}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
            placeholder="Escanear codigo o buscar producto..."
            className="w-full border-2 rounded-lg px-4 py-3 text-lg mb-4 focus:outline-none focus:border-primary"
            disabled={!cashSession}
          />

          {!cashSession ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-lg">
              Abre la caja para comenzar a vender
            </div>
          ) : cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-lg">
              Escanea un producto para comenzar
            </div>
          ) : (
            <div className="flex-1 overflow-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="pb-2">Producto</th>
                    <th className="pb-2 w-24 text-center">Cant.</th>
                    <th className="pb-2 w-28 text-right">Precio</th>
                    <th className="pb-2 w-28 text-right">Subtotal</th>
                    <th className="pb-2 w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => {
                    const lineTotal =
                      Number(item.product.price) * item.quantity - item.lineDiscount;
                    return (
                      <tr key={item.product.id} className="border-b">
                        <td className="py-3">
                          <div className="font-medium">{item.product.name}</div>
                          {item.product.presentation && (
                            <div className="text-xs text-gray-400">
                              {item.product.presentation}
                            </div>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity - 1)
                              }
                              className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 text-lg leading-none"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity + 1)
                              }
                              className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 text-lg leading-none"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          {currency}{Number(item.product.price).toFixed(2)}
                        </td>
                        <td className="py-3 text-right font-medium">
                          {currency}{lineTotal.toFixed(2)}
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-red-500 hover:text-red-700 text-lg"
                          >
                            ×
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

        {/* Totals panel */}
        <div className="w-72 border-l bg-gray-50 flex flex-col p-4">
          <div className="flex-1">
            <div className="text-sm text-gray-500 mb-1">Items: {cart.length}</div>
            <div className="space-y-2 mt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{currency}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Descuento</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={globalDiscount}
                  onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                  className="w-24 border rounded px-2 py-1 text-right text-sm"
                  disabled={!cashSession}
                />
              </div>
              <div className="border-t pt-2 flex justify-between text-xl font-bold text-primary">
                <span>Total</span>
                <span>{currency}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowPayment(true)}
            disabled={cart.length === 0 || !cashSession}
            className="w-full bg-primary text-white py-4 rounded-lg text-lg font-bold hover:bg-primary-hover disabled:opacity-40 transition-colors mt-4"
          >
            Cobrar
          </button>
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
  );
}
