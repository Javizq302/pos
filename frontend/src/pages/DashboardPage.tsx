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

/* ─── Inline SVG icon components ─── */
const IconSales = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const IconRevenue = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const IconProfit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const IconCash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 22, height: 22 }}>
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <circle cx="12" cy="12" r="3" />
    <line x1="1" y1="8" x2="4" y2="8" />
    <line x1="20" y1="8" x2="23" y2="8" />
    <line x1="1" y1="16" x2="4" y2="16" />
    <line x1="20" y1="16" x2="23" y2="16" />
  </svg>
);

const IconWarning = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const IconStar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .dash {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 1200px;
    margin: 0 auto;
    animation: dash-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes dash-enter {
    to { opacity: 1; }
  }

  /* ── Header ── */
  .dash-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32px;
  }

  .dash-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .dash-header-date {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  /* ── KPI Cards Grid ── */
  .dash-kpis {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 36px;
  }

  .dash-kpi {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 18px;
    padding: 28px 28px 24px;
    position: relative;
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    animation: kpi-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(16px);
  }

  .dash-kpi:nth-child(1) { animation-delay: 0.05s; }
  .dash-kpi:nth-child(2) { animation-delay: 0.1s; }
  .dash-kpi:nth-child(3) { animation-delay: 0.15s; }
  .dash-kpi:nth-child(4) { animation-delay: 0.2s; }

  @keyframes kpi-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .dash-kpi:hover {
    border-color: #e2e8f0;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.04);
    transform: translateY(-2px);
  }

  .dash-kpi-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;
  }

  .dash-kpi-icon svg {
    width: 24px;
    height: 24px;
  }

  .dash-kpi-icon.blue {
    background: #eff6ff;
    color: var(--color-primary);
  }

  .dash-kpi-icon.indigo {
    background: #eef2ff;
    color: #4f46e5;
  }

  .dash-kpi-icon.emerald {
    background: #ecfdf5;
    color: #059669;
  }

  .dash-kpi-icon.amber {
    background: #fffbeb;
    color: #d97706;
  }

  .dash-kpi-icon.slate {
    background: #f8fafc;
    color: #64748b;
  }

  .dash-kpi-label {
    font-size: 0.8125rem;
    font-weight: 500;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 8px;
  }

  .dash-kpi-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    line-height: 1.2;
  }

  .dash-kpi-value.emerald { color: #059669; }
  .dash-kpi-value.amber { color: #d97706; }
  .dash-kpi-value.slate { color: #94a3b8; }

  .dash-kpi-sub {
    font-size: 0.6875rem;
    color: #94a3b8;
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* Decorative corner accent */
  .dash-kpi::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 100px;
    height: 100px;
    border-radius: 0 18px 0 100px;
    opacity: 0.04;
    transition: opacity 0.3s ease;
  }

  .dash-kpi:hover::after {
    opacity: 0.07;
  }

  .dash-kpi.blue-accent::after { background: var(--color-primary); }
  .dash-kpi.indigo-accent::after { background: #4f46e5; }
  .dash-kpi.emerald-accent::after { background: #059669; }
  .dash-kpi.amber-accent::after { background: #d97706; }

  /* ── Two-column sections ── */
  .dash-columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-bottom: 24px;
  }

  .dash-section {
    animation: section-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(16px);
    animation-delay: 0.25s;
  }

  .dash-section:nth-child(2) {
    animation-delay: 0.3s;
  }

  .dash-section.full {
    animation-delay: 0.35s;
  }

  @keyframes section-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .dash-section-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }

  .dash-section-icon {
    display: flex;
    align-items: center;
    color: #94a3b8;
  }

  .dash-section-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #334155;
    letter-spacing: -0.01em;
  }

  .dash-section-badge {
    font-size: 0.6875rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 20px;
    margin-left: auto;
  }

  .dash-section-badge.red {
    background: #fef2f2;
    color: #dc2626;
  }

  /* ── Tables ── */
  .dash-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
  }

  .dash-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .dash-table thead {
    background: #fafbfc;
  }

  .dash-table th {
    padding: 10px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .dash-table th.right {
    text-align: right;
  }

  .dash-table td {
    padding: 12px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
  }

  .dash-table td.right {
    text-align: right;
  }

  .dash-table tbody tr:last-child td {
    border-bottom: none;
  }

  .dash-table tbody tr {
    transition: background 0.15s ease;
  }

  .dash-table tbody tr:hover {
    background: #f8fafc;
  }

  .dash-table .mono {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: #1e293b;
  }

  .dash-table .sale-id {
    color: var(--color-primary);
    font-weight: 600;
  }

  .dash-table .rank {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 6px;
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .dash-table .rank-1 { background: #fef3c7; color: #92400e; }
  .dash-table .rank-2 { background: #f1f5f9; color: #475569; }
  .dash-table .rank-3 { background: #fff7ed; color: #9a3412; }
  .dash-table .rank-default { background: #f8fafc; color: #94a3b8; }

  /* ── Stock badge ── */
  .stock-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 20px;
    background: #fef2f2;
    color: #dc2626;
  }

  .stock-min {
    color: #94a3b8;
    font-weight: 400;
    font-size: 0.75rem;
  }

  /* ── Low stock warning bar ── */
  .dash-lowstock-header {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #dc2626;
    margin-bottom: 16px;
  }

  .dash-lowstock-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #fef2f2;
    color: #dc2626;
  }

  /* ── Empty state ── */
  .dash-empty {
    padding: 32px;
    text-align: center;
    color: #94a3b8;
    font-size: 0.8125rem;
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
  }

  /* ── Pagination ── */
  .dash-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .dash-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .dash-pager-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .dash-pager-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    color: #475569;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0;
  }

  .dash-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .dash-pager-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .dash-pager-btn svg {
    width: 16px;
    height: 16px;
  }

  /* ── Loading skeleton ── */
  .dash-skeleton {
    padding: 32px 40px;
    max-width: 1200px;
    margin: 0 auto;
    font-family: 'Inter', sans-serif;
  }

  .skel {
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s ease-in-out infinite;
    border-radius: 8px;
  }

  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .skel-header { width: 140px; height: 28px; margin-bottom: 32px; }

  .skel-kpis {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 32px;
  }

  .skel-kpi {
    height: 150px;
    border-radius: 18px;
  }

  .skel-section { height: 240px; border-radius: 12px; }

  .skel-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  /* ── Responsive ── */
  @media (max-width: 1024px) {
    .dash-kpis {
      grid-template-columns: repeat(2, 1fr);
    }
    .dash-columns {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .dash {
      padding: 20px 16px;
    }
    .dash-kpis {
      grid-template-columns: 1fr;
    }
  }
`;

const PAGE_SIZE = 5;

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [salesPage, setSalesPage] = useState(0);
  const [productsPage, setProductsPage] = useState(0);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');

  useEffect(() => {
    api
      .get('/reports/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Error al cargar dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="dash-skeleton">
          <div className="skel skel-header" />
          <div className="skel-kpis">
            <div className="skel skel-kpi" />
            <div className="skel skel-kpi" />
            <div className="skel skel-kpi" />
            <div className="skel skel-kpi" />
          </div>
          <div className="skel-cols">
            <div className="skel skel-section" />
            <div className="skel skel-section" />
          </div>
        </div>
      </>
    );
  }

  if (!data) return <p className="p-6 text-gray-500">Error al cargar datos</p>;

  const today = new Date().toLocaleDateString('es-DO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const getRankClass = (index: number) => {
    if (index === 0) return 'rank-1';
    if (index === 1) return 'rank-2';
    if (index === 2) return 'rank-3';
    return 'rank-default';
  };

  // Pagination calculations
  const salesTotalPages = Math.ceil(data.recentSales.length / PAGE_SIZE);
  const salesSlice = data.recentSales.slice(salesPage * PAGE_SIZE, (salesPage + 1) * PAGE_SIZE);

  const productsTotalPages = Math.ceil(data.topProducts.length / PAGE_SIZE);
  const productsSlice = data.topProducts.slice(productsPage * PAGE_SIZE, (productsPage + 1) * PAGE_SIZE);

  return (
    <>
      <style>{styles}</style>
      <div className="dash">
        {/* ── Header ── */}
        <div className="dash-header">
          <h1>Dashboard</h1>
          <span className="dash-header-date">
            <IconClock />
            {today.charAt(0).toUpperCase() + today.slice(1)}
          </span>
        </div>

        {/* ── KPI Cards ── */}
        <div className="dash-kpis">
          {/* Sales count */}
          <div className="dash-kpi blue-accent">
            <div className="dash-kpi-icon blue">
              <IconSales />
            </div>
            <div className="dash-kpi-label">Ventas hoy</div>
            <div className="dash-kpi-value">{data.today.salesCount}</div>
          </div>

          {/* Revenue */}
          <div className="dash-kpi indigo-accent">
            <div className="dash-kpi-icon indigo">
              <IconRevenue />
            </div>
            <div className="dash-kpi-label">Total vendido</div>
            <div className="dash-kpi-value">
              {currency}
              {data.today.salesTotal.toFixed(2)}
            </div>
          </div>

          {/* Profit */}
          <div className="dash-kpi emerald-accent">
            <div className="dash-kpi-icon emerald">
              <IconProfit />
            </div>
            <div className="dash-kpi-label">Ganancia</div>
            <div className="dash-kpi-value emerald">
              {currency}
              {data.today.profit.toFixed(2)}
            </div>
          </div>

          {/* Cash register */}
          <div className="dash-kpi amber-accent">
            <div className="dash-kpi-icon amber">
              <IconCash />
            </div>
            <div className="dash-kpi-label">Caja</div>
            {data.cashSession ? (
              <>
                <div className="dash-kpi-value amber">Abierta</div>
                <div className="dash-kpi-sub">
                  {data.cashSession.username} · desde{' '}
                  {new Date(data.cashSession.openedAt).toLocaleTimeString('es-DO', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </>
            ) : (
              <div className="dash-kpi-value slate">Cerrada</div>
            )}
          </div>
        </div>

        {/* ── Two-column: Recent Sales + Top Products ── */}
        <div className="dash-columns">
          {/* Recent sales */}
          <div className="dash-section">
            <div className="dash-section-header">
              <span className="dash-section-icon"><IconClock /></span>
              <span className="dash-section-title">Últimas ventas</span>
            </div>
            {data.recentSales.length === 0 ? (
              <div className="dash-empty">No hay ventas registradas hoy</div>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Hora</th>
                      <th>Cajero</th>
                      <th className="right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesSlice.map((sale) => (
                      <tr key={sale.id}>
                        <td><span className="sale-id">{sale.id}</span></td>
                        <td>
                          {new Date(sale.date).toLocaleTimeString('es-DO', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td>{sale.username}</td>
                        <td className="right mono">
                          {currency}{Number(sale.total).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {salesTotalPages > 1 && (
                  <div className="dash-pager">
                    <span className="dash-pager-info">
                      {salesPage + 1} de {salesTotalPages}
                    </span>
                    <div className="dash-pager-btns">
                      <button
                        className="dash-pager-btn"
                        disabled={salesPage === 0}
                        onClick={() => setSalesPage((p) => p - 1)}
                        aria-label="Anterior"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                      </button>
                      <button
                        className="dash-pager-btn"
                        disabled={salesPage >= salesTotalPages - 1}
                        onClick={() => setSalesPage((p) => p + 1)}
                        aria-label="Siguiente"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Top products */}
          <div className="dash-section">
            <div className="dash-section-header">
              <span className="dash-section-icon"><IconStar /></span>
              <span className="dash-section-title">Productos más vendidos</span>
            </div>
            {data.topProducts.length === 0 ? (
              <div className="dash-empty">No hay ventas registradas hoy</div>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40 }}></th>
                      <th>Producto</th>
                      <th className="right">Cant.</th>
                      <th className="right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productsSlice.map((tp, i) => {
                      const globalIndex = productsPage * PAGE_SIZE + i;
                      return (
                        <tr key={tp.productId}>
                          <td>
                            <span className={`rank ${getRankClass(globalIndex)}`}>{globalIndex + 1}</span>
                          </td>
                          <td>{tp.name}</td>
                          <td className="right">{tp.quantity}</td>
                          <td className="right mono">
                            {currency}{Number(tp.total).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {productsTotalPages > 1 && (
                  <div className="dash-pager">
                    <span className="dash-pager-info">
                      {productsPage + 1} de {productsTotalPages}
                    </span>
                    <div className="dash-pager-btns">
                      <button
                        className="dash-pager-btn"
                        disabled={productsPage === 0}
                        onClick={() => setProductsPage((p) => p - 1)}
                        aria-label="Anterior"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                      </button>
                      <button
                        className="dash-pager-btn"
                        disabled={productsPage >= productsTotalPages - 1}
                        onClick={() => setProductsPage((p) => p + 1)}
                        aria-label="Siguiente"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Low stock ── */}
        {data.lowStockProducts.length > 0 && (
          <div className="dash-section full">
            <div className="dash-lowstock-header">
              <div className="dash-lowstock-icon">
                <IconWarning />
              </div>
              <span className="dash-section-title" style={{ color: '#dc2626' }}>
                Stock bajo
              </span>
              <span className="dash-section-badge red">
                {data.lowStockProducts.length}
              </span>
            </div>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th className="right">Stock actual</th>
                    <th className="right">Stock mínimo</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lowStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td className="right">
                        <span className="stock-badge">{p.stock}</span>
                      </td>
                      <td className="right stock-min">{p.stockMin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
