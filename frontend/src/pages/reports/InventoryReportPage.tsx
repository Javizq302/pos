import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { reportsApi, InventoryItem } from '../../api/reports';
import { useSettingsStore } from '../../stores/settings.store';

export default function InventoryReportPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');

  useEffect(() => {
    reportsApi
      .inventoryValuation()
      .then(setItems)
      .catch(() => toast.error('Error al cargar inventario'))
      .finally(() => setLoading(false));
  }, []);

  const totalCostValue = items.reduce(
    (sum, i) => sum + Number(i.cost) * i.stock,
    0,
  );
  const totalSaleValue = items.reduce(
    (sum, i) => sum + Number(i.price) * i.stock,
    0,
  );
  const totalUnits = items.reduce((sum, i) => sum + i.stock, 0);

  // Group by category
  const categories = [...new Set(items.map((i) => i.category))].sort();

  if (loading) return <p className="p-6 text-gray-500">Cargando...</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">
        Inventario Valorizado
      </h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-primary-light rounded-lg p-4">
          <div className="text-sm text-gray-600">Total unidades</div>
          <div className="text-2xl font-bold">{totalUnits}</div>
        </div>
        <div className="bg-primary-light rounded-lg p-4">
          <div className="text-sm text-gray-600">Valor al costo</div>
          <div className="text-2xl font-bold">
            {currency}{totalCostValue.toFixed(2)}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-gray-600">Valor a precio de venta</div>
          <div className="text-2xl font-bold text-green-600">
            {currency}{totalSaleValue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* By category */}
      {categories.map((cat) => {
        const catItems = items.filter((i) => i.category === cat);
        return (
          <div key={cat} className="mb-6">
            <h2 className="font-semibold text-lg mb-2">{cat}</h2>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left text-sm">
                  <th className="p-2">Codigo</th>
                  <th className="p-2">Producto</th>
                  <th className="p-2 text-right">Stock</th>
                  <th className="p-2 text-right">Costo</th>
                  <th className="p-2 text-right">Precio</th>
                  <th className="p-2 text-right">Valor (costo)</th>
                  <th className="p-2 text-right">Valor (venta)</th>
                </tr>
              </thead>
              <tbody>
                {catItems.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-mono text-sm">{item.barcode}</td>
                    <td className="p-2">{item.name}</td>
                    <td className="p-2 text-right">{item.stock}</td>
                    <td className="p-2 text-right">
                      {currency}{Number(item.cost).toFixed(2)}
                    </td>
                    <td className="p-2 text-right">
                      {currency}{Number(item.price).toFixed(2)}
                    </td>
                    <td className="p-2 text-right">
                      {currency}{(Number(item.cost) * item.stock).toFixed(2)}
                    </td>
                    <td className="p-2 text-right font-medium">
                      {currency}{(Number(item.price) * item.stock).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
