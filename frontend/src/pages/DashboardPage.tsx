import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../api/client';
import { useSettingsStore } from '../stores/settings.store';

interface DashboardData {
  today: {
    salesCount: number;
    salesTotal: number;
    profit: number;
  };
  topProducts: {
    productId: number;
    name: string;
    quantity: number;
    total: number;
  }[];
  lowStockProducts: {
    id: number;
    name: string;
    stock: number;
    stockMin: number;
  }[];
  cashSession: {
    username: string;
    openedAt: string;
  } | null;
  recentSales: {
    id: number;
    date: string;
    total: number;
    username: string;
    itemCount: number;
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');

  useEffect(() => {
    api
      .get('/reports/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Error al cargar dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-6 text-gray-500">Cargando...</p>;
  if (!data) return <p className="p-6 text-gray-500">Error al cargar datos</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Dashboard</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-primary-light rounded-lg p-4">
          <div className="text-sm text-gray-600">Ventas hoy</div>
          <div className="text-2xl font-bold">{data.today.salesCount}</div>
        </div>
        <div className="bg-primary-light rounded-lg p-4">
          <div className="text-sm text-gray-600">Total vendido hoy</div>
          <div className="text-2xl font-bold">
            {currency}{data.today.salesTotal.toFixed(2)}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-sm text-gray-600">Ganancia hoy</div>
          <div className="text-2xl font-bold text-green-600">
            {currency}{data.today.profit.toFixed(2)}
          </div>
        </div>
        <div className={`rounded-lg p-4 ${data.cashSession ? 'bg-yellow-50' : 'bg-gray-100'}`}>
          <div className="text-sm text-gray-600">Caja</div>
          {data.cashSession ? (
            <div>
              <div className="text-lg font-bold text-yellow-700">Abierta</div>
              <div className="text-xs text-gray-500">
                {data.cashSession.username} desde{' '}
                {new Date(data.cashSession.openedAt).toLocaleTimeString('es-DO', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          ) : (
            <div className="text-lg font-bold text-gray-400">Cerrada</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Recent sales */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Ultimas ventas</h2>
          {data.recentSales.length === 0 ? (
            <p className="text-gray-400 text-sm">No hay ventas hoy</p>
          ) : (
            <div className="bg-white rounded-lg border">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="p-3">#</th>
                    <th className="p-3">Hora</th>
                    <th className="p-3">Cajero</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentSales.map((sale) => (
                    <tr key={sale.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-3 text-sm">{sale.id}</td>
                      <td className="p-3 text-sm">
                        {new Date(sale.date).toLocaleTimeString('es-DO', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="p-3 text-sm">{sale.username}</td>
                      <td className="p-3 text-right font-medium">
                        {currency}{Number(sale.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top products */}
        <div>
          <h2 className="font-semibold text-lg mb-3">Productos mas vendidos hoy</h2>
          {data.topProducts.length === 0 ? (
            <p className="text-gray-400 text-sm">No hay ventas hoy</p>
          ) : (
            <div className="bg-white rounded-lg border">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-gray-500">
                    <th className="p-3">Producto</th>
                    <th className="p-3 text-right">Cant.</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topProducts.map((tp) => (
                    <tr key={tp.productId} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="p-3 text-sm">{tp.name}</td>
                      <td className="p-3 text-right">{tp.quantity}</td>
                      <td className="p-3 text-right font-medium">
                        {currency}{Number(tp.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Low stock */}
      {data.lowStockProducts.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold text-lg mb-3 text-red-600">
            Productos con stock bajo ({data.lowStockProducts.length})
          </h2>
          <div className="bg-white rounded-lg border">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-gray-500">
                  <th className="p-3">Producto</th>
                  <th className="p-3 text-right">Stock actual</th>
                  <th className="p-3 text-right">Stock minimo</th>
                </tr>
              </thead>
              <tbody>
                {data.lowStockProducts.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="p-3 text-sm">{p.name}</td>
                    <td className="p-3 text-right">
                      <span className="text-red-600 font-semibold">{p.stock}</span>
                    </td>
                    <td className="p-3 text-right text-gray-500">{p.stockMin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
