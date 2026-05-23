import { useState, FormEvent } from 'react';

interface Props {
  mode: 'open' | 'close';
  onConfirm: (amount: number) => void;
  onClose: () => void;
}

export default function CashRegisterModal({ mode, onConfirm, onClose }: Props) {
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirm(parseFloat(amount) || 0);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl"
      >
        <h2 className="text-xl font-bold text-primary mb-4">
          {mode === 'open' ? 'Abrir Caja' : 'Cerrar Caja'}
        </h2>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            {mode === 'open'
              ? 'Monto inicial en efectivo'
              : 'Efectivo contado en caja'}
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border rounded px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-primary"
            autoFocus
            required
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-primary text-white py-2 rounded hover:bg-primary-hover transition-colors"
          >
            {mode === 'open' ? 'Abrir' : 'Cerrar'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border py-2 rounded hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
