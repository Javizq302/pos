import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { inventoryApi, StockEntry } from '../../api/inventory';

export default function StockEntriesPage() {
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    inventoryApi
      .getEntries()
      .then(setEntries)
      .catch(() => toast.error('Error al cargar entradas'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Entradas de Mercancia</h1>
        <button
          onClick={() => navigate('/inventory/entries/new')}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
        >
          + Nueva Entrada
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : entries.length === 0 ? (
        <p className="text-gray-500">No hay entradas registradas</p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary-light text-left">
              <th className="p-3">Fecha</th>
              <th className="p-3">Proveedor</th>
              <th className="p-3">Items</th>
              <th className="p-3 text-right">Costo Total</th>
              <th className="p-3">Usuario</th>
              <th className="p-3">Notas</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-b hover:bg-gray-50">
                <td className="p-3 text-sm">
                  {new Date(entry.date).toLocaleDateString('es-DO')}
                </td>
                <td className="p-3">{entry.supplier?.name || '-'}</td>
                <td className="p-3">{entry.items.length} productos</td>
                <td className="p-3 text-right">
                  {Number(entry.totalCost).toFixed(2)}
                </td>
                <td className="p-3 text-sm">{entry.user.username}</td>
                <td className="p-3 text-sm text-gray-600">
                  {entry.notes || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
