import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { reportsApi, SaleReport } from '../../api/reports';
import { useSettingsStore } from '../../stores/settings.store';

const PAGE_SIZES = [10, 20, 50, 100];

type SortField = 'id' | 'date' | 'total' | 'discount';
type SortDir = 'asc' | 'desc';

export default function SalesReportPage() {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [sales, setSales] = useState<SaleReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterMethod, setFilterMethod] = useState<string>('');
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await reportsApi.salesByPeriod(from, to);
      setSales(data);
      setFetched(true);
      setPage(1);
    } catch {
      toast.error('Error al cargar reporte');
    } finally {
      setLoading(false);
    }
  };

  // Get all unique payment methods from data
  const availableMethods = useMemo(() => {
    const methods = new Set<string>();
    sales.forEach((s) => s.payments.forEach((p) => methods.add(p.method)));
    return [...methods].sort();
  }, [sales]);

  // Filter by payment method
  const filteredSales = useMemo(() => {
    if (!filterMethod) return sales;
    return sales.filter((s) =>
      s.payments.some((p) => p.method === filterMethod),
    );
  }, [sales, filterMethod]);

  // Sort
  const sortedSales = useMemo(() => {
    const sorted = [...filteredSales].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'id':
          cmp = a.id - b.id;
          break;
        case 'date':
          cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'total':
          cmp = Number(a.total) - Number(b.total);
          break;
        case 'discount':
          cmp = Number(a.discount) - Number(b.discount);
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [filteredSales, sortField, sortDir]);

  // Stats from filtered sales
  const totalSales = filteredSales.reduce((sum, s) => sum + Number(s.total), 0);
  const totalDiscount = filteredSales.reduce((sum, s) => sum + Number(s.discount), 0);
  const totalCost = filteredSales.reduce(
    (sum, s) =>
      sum +
      s.items.reduce((iSum, item) => iSum + Number(item.product.cost) * item.quantity, 0),
    0,
  );
  const profit = totalSales - totalCost;

  const paymentTotals = filteredSales.reduce(
    (acc, s) => {
      s.payments.forEach((p) => {
        acc[p.method] = (acc[p.method] || 0) + Number(p.amount);
      });
      return acc;
    },
    {} as Record<string, number>,
  );

  // Pagination
  const totalPages = Math.ceil(sortedSales.length / pageSize);
  const paginatedSales = sortedSales.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="text-gray-400 ml-1">↕</span>;
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Reporte de Ventas</h1>

      {/* Filters */}
      <div className="flex items-end gap-4 mb-6 flex-wrap">
        <div>
          <label className="block text-sm font-medium mb-1">Desde</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Hasta</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          onClick={fetchReport}
          disabled={loading}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover disabled:opacity-50 transition-colors"
        >
          {loading ? 'Cargando...' : 'Generar'}
        </button>

        {fetched && availableMethods.length > 0 && (
          <div>
            <label className="block text-sm font-medium mb-1">Metodo de pago</label>
            <select
              value={filterMethod}
              onChange={(e) => {
                setFilterMethod(e.target.value);
                setPage(1);
              }}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todos</option>
              {availableMethods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {fetched && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-primary-light rounded-lg p-4">
              <div className="text-sm text-gray-600">Ventas</div>
              <div className="text-2xl font-bold">{filteredSales.length}</div>
            </div>
            <div className="bg-primary-light rounded-lg p-4">
              <div className="text-sm text-gray-600">Total vendido</div>
              <div className="text-2xl font-bold">
                {currency}{totalSales.toFixed(2)}
              </div>
            </div>
            <div className="bg-primary-light rounded-lg p-4">
              <div className="text-sm text-gray-600">Descuentos</div>
              <div className="text-2xl font-bold">
                {currency}{totalDiscount.toFixed(2)}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Ganancia</div>
              <div className="text-2xl font-bold text-green-600">
                {currency}{profit.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Payment breakdown */}
          {Object.keys(paymentTotals).length > 0 && (
            <div className="mb-6">
              <h2 className="font-semibold mb-2">Desglose por metodo de pago</h2>
              <div className="flex gap-4">
                {Object.entries(paymentTotals).map(([method, amount]) => (
                  <div key={method} className="bg-gray-50 rounded px-4 py-2">
                    <span className="text-sm text-gray-600">{method}: </span>
                    <span className="font-medium">{currency}{amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sales table */}
          {sortedSales.length === 0 ? (
            <p className="text-gray-500">No hay ventas en este periodo</p>
          ) : (
            <>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-primary-light text-left">
                    <th
                      className="p-3 cursor-pointer select-none"
                      onClick={() => handleSort('id')}
                    >
                      # <SortIcon field="id" />
                    </th>
                    <th
                      className="p-3 cursor-pointer select-none"
                      onClick={() => handleSort('date')}
                    >
                      Fecha <SortIcon field="date" />
                    </th>
                    <th className="p-3">Cajero</th>
                    <th className="p-3 text-center">Items</th>
                    <th className="p-3 text-right">Subtotal</th>
                    <th
                      className="p-3 text-right cursor-pointer select-none"
                      onClick={() => handleSort('discount')}
                    >
                      Desc. <SortIcon field="discount" />
                    </th>
                    <th
                      className="p-3 text-right cursor-pointer select-none"
                      onClick={() => handleSort('total')}
                    >
                      Total <SortIcon field="total" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedSales.map((sale) => (
                    <tr key={sale.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-sm">{sale.id}</td>
                      <td className="p-3 text-sm">
                        {new Date(sale.date).toLocaleString('es-DO', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </td>
                      <td className="p-3 text-sm">{sale.user.username}</td>
                      <td className="p-3 text-center">{sale.items.length}</td>
                      <td className="p-3 text-right">
                        {currency}{Number(sale.subtotal).toFixed(2)}
                      </td>
                      <td className="p-3 text-right">
                        {Number(sale.discount) > 0
                          ? `-${currency}${Number(sale.discount).toFixed(2)}`
                          : '-'}
                      </td>
                      <td className="p-3 text-right font-medium">
                        {currency}{Number(sale.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Mostrar</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <span className="text-gray-600">por pagina</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">
                    {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, sortedSales.length)} de {sortedSales.length}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-40 transition-colors"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-40 transition-colors"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
