import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { inventoryApi, StockEntry } from '../../api/inventory';
import { useSettingsStore } from '../../stores/settings.store';

/* ─── Inline SVG Icons ─── */
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconPackage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const IconTruck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const IconUser = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
const IconChevronLeft = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const IconChevronRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .se {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 960px;
    margin: 0 auto;
    animation: se-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes se-enter { to { opacity: 1; } }

  /* ── Header ── */
  .se-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .se-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .se-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  .se-add-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border: none;
    border-radius: 10px;
    font-size: 0.875rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
    box-shadow: 0 4px 14px rgba(30, 64, 175, 0.25);
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .se-add-btn svg { width: 16px; height: 16px; }

  .se-add-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  /* ── Table ── */
  .se-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
    animation: se-table-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  @keyframes se-table-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .se-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .se-table thead { background: #fafbfc; }

  .se-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .se-table th.center { text-align: center; }
  .se-table th.right { text-align: right; }

  .se-table td {
    padding: 14px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .se-table td.center { text-align: center; }
  .se-table td.right { text-align: right; }

  .se-table tbody tr:last-child td { border-bottom: none; }
  .se-table tbody tr { transition: background 0.15s ease; }
  .se-table tbody tr:hover { background: #f8fafc; }

  .se-date {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
    color: #1e293b;
  }

  .se-date svg { width: 13px; height: 13px; color: #94a3b8; }

  .se-supplier {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #64748b;
  }

  .se-supplier svg { width: 13px; height: 13px; color: #94a3b8; }
  .se-supplier.empty { color: #cbd5e1; }

  .se-user {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #94a3b8;
    font-size: 0.75rem;
  }

  .se-user svg { width: 12px; height: 12px; }

  .se-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 22px;
    padding: 0 8px;
    border-radius: 20px;
    background: var(--color-primary-light);
    color: var(--color-primary);
    font-size: 0.6875rem;
    font-weight: 700;
  }

  .se-cost {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: #1e293b;
  }

  .se-notes {
    color: #94a3b8;
    font-size: 0.75rem;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .se-notes.empty { color: #e2e8f0; }

  /* ── Detail toggle ── */
  .se-detail-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .se-detail-btn svg { width: 15px; height: 15px; }
  .se-detail-btn:hover { background: #eff6ff; color: var(--color-primary); }

  /* ── Expanded row ── */
  .se-expanded-row td {
    padding: 0 16px 14px 16px;
    background: #fafbfc;
  }

  .se-items-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.75rem;
    margin-top: 4px;
  }

  .se-items-table th {
    padding: 8px 12px;
    text-align: left;
    font-size: 0.625rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #e2e8f0;
  }

  .se-items-table th.right { text-align: right; }

  .se-items-table td {
    padding: 8px 12px;
    color: #475569;
    border-bottom: 1px solid #f1f5f9;
  }

  .se-items-table td.right { text-align: right; }
  .se-items-table tbody tr:last-child td { border-bottom: none; }

  /* ── Pagination ── */
  .se-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .se-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .se-pager-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .se-pager-btn {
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

  .se-pager-btn svg { width: 16px; height: 16px; }

  .se-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .se-pager-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  /* ── Empty State ── */
  .se-empty {
    padding: 60px 32px;
    text-align: center;
    animation: se-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  .se-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .se-empty-icon svg { width: 26px; height: 26px; color: #cbd5e1; }

  .se-empty-text {
    font-size: 0.875rem;
    color: #94a3b8;
    font-weight: 500;
  }

  /* ── Loading ── */
  .se-skel {
    padding: 32px 40px;
    max-width: 960px;
    margin: 0 auto;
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

  .skel-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
  }

  .skel-title { width: 220px; height: 28px; }
  .skel-btn-ph { width: 170px; height: 40px; border-radius: 10px; }
  .skel-table { width: 100%; height: 320px; border-radius: 12px; }

  @media (max-width: 640px) {
    .se { padding: 20px 16px; }
  }
`;

const PAGE_SIZE = 8;

export default function StockEntriesPage() {
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');

  useEffect(() => {
    inventoryApi
      .getEntries()
      .then(setEntries)
      .catch(() => toast.error('Error al cargar entradas'))
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.ceil(entries.length / PAGE_SIZE);
  const pageSlice = entries.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="se-skel">
          <div className="skel-row">
            <div className="skel skel-title" />
            <div className="skel skel-btn-ph" />
          </div>
          <div className="skel skel-table" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="se">
        {/* ── Header ── */}
        <div className="se-header">
          <div>
            <h1>Entradas de Mercancia</h1>
            <div className="se-header-sub">
              {entries.length} entrada{entries.length !== 1 ? 's' : ''} registrada{entries.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button onClick={() => navigate('/inventory/entries/new')} className="se-add-btn">
            <IconPlus />
            Nueva Entrada
          </button>
        </div>

        {/* ── Table ── */}
        {entries.length === 0 ? (
          <div className="se-empty">
            <div className="se-empty-icon"><IconPackage /></div>
            <div className="se-empty-text">No hay entradas registradas</div>
          </div>
        ) : (
          <div className="se-table-wrap">
            <table className="se-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Proveedor</th>
                  <th className="center">Items</th>
                  <th className="right">Costo Total</th>
                  <th>Usuario</th>
                  <th>Notas</th>
                  <th className="center">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.map((entry) => (
                  <>
                    <tr key={entry.id}>
                      <td>
                        <span className="se-date">
                          <IconCalendar />
                          {new Date(entry.date).toLocaleDateString('es-DO')}
                        </span>
                      </td>
                      <td>
                        {entry.supplier ? (
                          <span className="se-supplier">
                            <IconTruck />
                            {entry.supplier.name}
                          </span>
                        ) : (
                          <span className="se-supplier empty">--</span>
                        )}
                      </td>
                      <td className="center">
                        <span className="se-badge">{entry.items.length}</span>
                      </td>
                      <td className="right">
                        <span className="se-cost">{currency}{Number(entry.totalCost).toFixed(2)}</span>
                      </td>
                      <td>
                        <span className="se-user">
                          <IconUser />
                          {entry.user.username}
                        </span>
                      </td>
                      <td>
                        <span className={`se-notes ${!entry.notes ? 'empty' : ''}`}>
                          {entry.notes || '--'}
                        </span>
                      </td>
                      <td className="center">
                        <button
                          className="se-detail-btn"
                          onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                          title="Ver detalle"
                        >
                          <IconEye />
                        </button>
                      </td>
                    </tr>
                    {expandedId === entry.id && (
                      <tr key={`detail-${entry.id}`} className="se-expanded-row">
                        <td colSpan={7}>
                          <table className="se-items-table">
                            <thead>
                              <tr>
                                <th>Producto</th>
                                <th className="right">Cantidad</th>
                                <th className="right">Costo Unit.</th>
                                <th className="right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {entry.items.map((item) => (
                                <tr key={item.id}>
                                  <td>{item.product?.name || `Producto #${item.productId}`}</td>
                                  <td className="right">{item.quantity}</td>
                                  <td className="right">{currency}{Number(item.unitCost).toFixed(2)}</td>
                                  <td className="right">{currency}{(item.quantity * Number(item.unitCost)).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="se-pager">
                <span className="se-pager-info">
                  {page * PAGE_SIZE + 1}--{Math.min((page + 1) * PAGE_SIZE, entries.length)} de {entries.length}
                </span>
                <div className="se-pager-btns">
                  <button
                    className="se-pager-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Anterior"
                  >
                    <IconChevronLeft />
                  </button>
                  <button
                    className="se-pager-btn"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Siguiente"
                  >
                    <IconChevronRight />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
