import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { inventoryApi, StockEntryFormData } from '../../api/inventory';
import { productsApi, Product } from '../../api/products';
import { suppliersApi, Supplier } from '../../api/suppliers';

interface EntryLine {
  productId: number;
  productName: string;
  quantity: number;
  unitCost: number;
}

export default function StockEntryFormPage() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supplierId, setSupplierId] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<EntryLine[]>([]);
  const [loading, setLoading] = useState(false);

  // Product search for adding lines
  const [searchBarcode, setSearchBarcode] = useState('');

  useEffect(() => {
    suppliersApi.getAll().then(setSuppliers).catch(() => {});
    productsApi.getAll().then(setProducts).catch(() => {});
  }, []);

  const addLine = () => {
    if (!searchBarcode.trim()) return;
    const product = products.find(
      (p) => p.barcode === searchBarcode || p.name.toLowerCase().includes(searchBarcode.toLowerCase()),
    );
    if (!product) {
      toast.error('Producto no encontrado');
      return;
    }
    if (lines.find((l) => l.productId === product.id)) {
      toast.error('Producto ya agregado');
      return;
    }
    setLines([
      ...lines,
      {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitCost: Number(product.cost),
      },
    ]);
    setSearchBarcode('');
  };

  const updateLine = (index: number, field: 'quantity' | 'unitCost', value: number) => {
    setLines(lines.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const totalCost = lines.reduce((sum, l) => sum + l.quantity * l.unitCost, 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      toast.error('Agrega al menos un producto');
      return;
    }
    setLoading(true);
    const payload: StockEntryFormData = {
      supplierId: supplierId ? Number(supplierId) : undefined,
      totalCost,
      notes: notes || undefined,
      items: lines.map((l) => ({
        productId: l.productId,
        quantity: l.quantity,
        unitCost: l.unitCost,
      })),
    };
    try {
      await inventoryApi.createEntry(payload);
      toast.success('Entrada registrada');
      navigate('/inventory/entries');
    } catch {
      toast.error('Error al registrar entrada');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Nueva Entrada de Mercancia</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Proveedor</label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : '')}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Sin proveedor</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notas</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Factura #, referencia, etc."
            />
          </div>
        </div>

        {/* Add product line */}
        <div className="border-t pt-4">
          <label className="block text-sm font-medium mb-1">Agregar producto</label>
          <div className="flex gap-2">
            <input
              value={searchBarcode}
              onChange={(e) => setSearchBarcode(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLine(); } }}
              placeholder="Codigo de barras o nombre"
              className="flex-1 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={addLine}
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
            >
              Agregar
            </button>
          </div>
        </div>

        {/* Lines table */}
        {lines.length > 0 && (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-light text-left">
                <th className="p-2">Producto</th>
                <th className="p-2 w-24">Cantidad</th>
                <th className="p-2 w-32">Costo Unit.</th>
                <th className="p-2 text-right w-28">Subtotal</th>
                <th className="p-2 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, i) => (
                <tr key={line.productId} className="border-b">
                  <td className="p-2">{line.productName}</td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="1"
                      value={line.quantity}
                      onChange={(e) => updateLine(i, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-full border rounded px-2 py-1"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.unitCost}
                      onChange={(e) => updateLine(i, 'unitCost', parseFloat(e.target.value) || 0)}
                      className="w-full border rounded px-2 py-1"
                    />
                  </td>
                  <td className="p-2 text-right">
                    {(line.quantity * line.unitCost).toFixed(2)}
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeLine(i)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      X
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td className="p-2" colSpan={3}>Total</td>
                <td className="p-2 text-right">{totalCost.toFixed(2)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading || lines.length === 0}
            className="bg-primary text-white px-6 py-2 rounded hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {loading ? 'Guardando...' : 'Registrar Entrada'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/inventory/entries')}
            className="border px-6 py-2 rounded hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
