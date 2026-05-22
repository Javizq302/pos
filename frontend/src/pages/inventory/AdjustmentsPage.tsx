import { useEffect, useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { inventoryApi, StockAdjustment, AdjustmentFormData } from '../../api/inventory';
import { productsApi, Product } from '../../api/products';

const ADJUSTMENT_TYPES = [
  { value: 'MERMA', label: 'Merma' },
  { value: 'ROTURA', label: 'Rotura' },
  { value: 'CONTEO_FISICO', label: 'Conteo fisico' },
  { value: 'VENCIMIENTO', label: 'Vencimiento' },
  { value: 'OTRO', label: 'Otro' },
];

export default function AdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AdjustmentFormData>({
    productId: 0,
    type: 'CONTEO_FISICO',
    quantity: 0,
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [adj, prods] = await Promise.all([
        inventoryApi.getAdjustments(),
        productsApi.getAll(),
      ]);
      setAdjustments(adj);
      setProducts(prods);
    } catch {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.productId) {
      toast.error('Selecciona un producto');
      return;
    }
    if (form.quantity === 0) {
      toast.error('La cantidad no puede ser 0');
      return;
    }
    setSubmitting(true);
    try {
      await inventoryApi.createAdjustment({
        ...form,
        reason: form.reason || undefined,
      });
      toast.success('Ajuste registrado');
      setShowForm(false);
      setForm({ productId: 0, type: 'CONTEO_FISICO', quantity: 0, reason: '' });
      fetchData();
    } catch {
      toast.error('Error al registrar ajuste');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Ajustes de Inventario</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
        >
          + Nuevo Ajuste
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Producto *</label>
              <select
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: Number(e.target.value) })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option value={0}>Seleccionar producto</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo *</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as AdjustmentFormData['type'] })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {ADJUSTMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Cantidad * (negativo para restar)
              </label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Motivo</label>
              <input
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Ej: Se encontraron 3 unidades extras"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Guardando...' : 'Registrar Ajuste'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border px-4 py-2 rounded hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : adjustments.length === 0 ? (
        <p className="text-gray-500">No hay ajustes registrados</p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary-light text-left">
              <th className="p-3">Fecha</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Tipo</th>
              <th className="p-3 text-right">Cantidad</th>
              <th className="p-3">Motivo</th>
              <th className="p-3">Usuario</th>
            </tr>
          </thead>
          <tbody>
            {adjustments.map((adj) => (
              <tr key={adj.id} className="border-b hover:bg-gray-50">
                <td className="p-3 text-sm">
                  {new Date(adj.date).toLocaleDateString('es-DO')}
                </td>
                <td className="p-3">{adj.product.name}</td>
                <td className="p-3">
                  {ADJUSTMENT_TYPES.find((t) => t.value === adj.type)?.label || adj.type}
                </td>
                <td className={`p-3 text-right font-semibold ${adj.quantity < 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {adj.quantity > 0 ? '+' : ''}{adj.quantity}
                </td>
                <td className="p-3 text-sm text-gray-600">{adj.reason || '-'}</td>
                <td className="p-3 text-sm">{adj.user.username}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
