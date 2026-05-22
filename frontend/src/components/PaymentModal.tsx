import { useState, FormEvent } from 'react';
import { SalePayment } from '../api/sales';

interface Props {
  total: number;
  currency: string;
  onConfirm: (payments: SalePayment[]) => void;
  onClose: () => void;
}

type PaymentMethod = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'TARJETA', label: 'Tarjeta' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
];

export default function PaymentModal({ total, currency, onConfirm, onClose }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('EFECTIVO');
  const [isMixed, setIsMixed] = useState(false);
  const [cashAmount, setCashAmount] = useState(total);
  const [payments, setPayments] = useState<SalePayment[]>([]);

  const totalPaid = isMixed
    ? payments.reduce((sum, p) => sum + p.amount, 0)
    : cashAmount;
  const remaining = total - (isMixed ? totalPaid : 0);
  const change = method === 'EFECTIVO' && !isMixed ? cashAmount - total : 0;

  const addMixedPayment = () => {
    if (remaining <= 0) return;
    setPayments([...payments, { method, amount: remaining }]);
  };

  const removeMixedPayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (isMixed) {
      if (totalPaid < total) return;
      onConfirm(payments);
    } else {
      if (method === 'EFECTIVO' && cashAmount < total) return;
      onConfirm([{ method, amount: method === 'EFECTIVO' ? cashAmount : total }]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl"
      >
        <h2 className="text-xl font-bold text-primary mb-2">Cobrar</h2>
        <div className="text-3xl font-bold text-center my-4">
          {currency}{total.toFixed(2)}
        </div>

        {/* Toggle mixed */}
        <label className="flex items-center gap-2 text-sm mb-4">
          <input
            type="checkbox"
            checked={isMixed}
            onChange={(e) => {
              setIsMixed(e.target.checked);
              setPayments([]);
            }}
            className="accent-primary"
          />
          Pago mixto (combinar metodos)
        </label>

        {!isMixed ? (
          <>
            {/* Single payment */}
            <div className="flex gap-2 mb-4">
              {METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMethod(m.value)}
                  className={`flex-1 py-2 rounded border text-sm font-medium transition-colors ${
                    method === m.value
                      ? 'bg-primary text-white border-primary'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {method === 'EFECTIVO' && (
              <>
                <div className="mb-2">
                  <label className="block text-sm font-medium mb-1">
                    Efectivo recibido
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(parseFloat(e.target.value) || 0)}
                    className="w-full border rounded px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    autoFocus
                  />
                </div>
                {cashAmount >= total && (
                  <div className="text-center text-lg font-bold text-green-600 mb-4">
                    Cambio: {currency}{change.toFixed(2)}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {/* Mixed payment */}
            {payments.length > 0 && (
              <div className="mb-3 space-y-1">
                {payments.map((p, i) => (
                  <div key={i} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded">
                    <span className="text-sm">
                      {METHODS.find((m) => m.value === p.method)?.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{currency}{p.amount.toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => removeMixedPayment(i)}
                        className="text-red-500 text-sm"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {remaining > 0 && (
              <div className="flex gap-2 mb-3">
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="border rounded px-2 py-2 text-sm"
                >
                  {METHODS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={remaining}
                  defaultValue={remaining}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    // Update the last payment amount before it's added
                    setCashAmount(val);
                  }}
                  className="flex-1 border rounded px-2 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPayments([...payments, { method, amount: Math.min(cashAmount || remaining, remaining) }]);
                  }}
                  className="bg-primary text-white px-3 py-2 rounded text-sm hover:bg-primary-hover transition-colors"
                >
                  Agregar
                </button>
              </div>
            )}

            <div className="text-sm mb-4">
              Pagado: {currency}{totalPaid.toFixed(2)} / Restante: {currency}{Math.max(0, remaining).toFixed(2)}
            </div>
          </>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={
              isMixed ? totalPaid < total : method === 'EFECTIVO' && cashAmount < total
            }
            className="flex-1 bg-primary text-white py-3 rounded font-bold hover:bg-primary-hover disabled:opacity-40 transition-colors"
          >
            Confirmar Venta
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border py-3 rounded hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
