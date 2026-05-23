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

/* ─── Inline SVG Icons ─── */
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconX = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconSave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
);
const IconSliders = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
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

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .adj {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 960px;
    margin: 0 auto;
    animation: adj-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes adj-enter { to { opacity: 1; } }

  /* ── Header ── */
  .adj-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .adj-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .adj-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  .adj-add-btn {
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

  .adj-add-btn svg { width: 16px; height: 16px; }

  .adj-add-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  /* ── Inline Form Card ── */
  .adj-form-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 24px;
    animation: adj-form-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(-8px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  }

  @keyframes adj-form-in {
    to { opacity: 1; transform: translateY(0); }
  }

  .adj-form-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f1f5f9;
  }

  .adj-form-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .adj-form-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: #fffbeb;
    color: #d97706;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .adj-form-icon svg { width: 18px; height: 18px; }

  .adj-form-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #1e293b;
  }

  .adj-form-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #94a3b8;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .adj-form-close svg { width: 16px; height: 16px; }
  .adj-form-close:hover { background: #f1f5f9; color: #475569; }

  .adj-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
  }

  .adj-form-group {
    display: flex;
    flex-direction: column;
  }

  .adj-form-group.full { grid-column: 1 / -1; }

  .adj-form-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
  }

  .adj-form-label .req { color: #ef4444; font-size: 0.625rem; }

  .adj-form-hint {
    font-size: 0.6875rem;
    color: #94a3b8;
    margin-top: 4px;
  }

  .adj-form-input {
    width: 100%;
    padding: 10px 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.875rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }

  .adj-form-input::placeholder { color: #cbd5e1; }

  .adj-form-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  select.adj-form-input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  .adj-form-actions {
    display: flex;
    gap: 10px;
  }

  .adj-form-submit {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
    box-shadow: 0 2px 8px rgba(30, 64, 175, 0.2);
    transition: all 0.2s ease;
  }

  .adj-form-submit svg { width: 14px; height: 14px; }
  .adj-form-submit:hover { box-shadow: 0 4px 14px rgba(30, 64, 175, 0.3); }
  .adj-form-submit:disabled { opacity: 0.5; cursor: not-allowed; }

  .adj-form-cancel-btn {
    display: inline-flex;
    align-items: center;
    padding: 10px 18px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    color: #64748b;
    cursor: pointer;
    background: #ffffff;
    transition: all 0.2s ease;
  }

  .adj-form-cancel-btn:hover { background: #f8fafc; border-color: #cbd5e1; }

  /* ── Table ── */
  .adj-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
    animation: adj-table-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  @keyframes adj-table-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .adj-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .adj-table thead { background: #fafbfc; }

  .adj-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .adj-table th.center { text-align: center; }
  .adj-table th.right { text-align: right; }

  .adj-table td {
    padding: 14px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .adj-table td.center { text-align: center; }
  .adj-table td.right { text-align: right; }

  .adj-table tbody tr:last-child td { border-bottom: none; }
  .adj-table tbody tr { transition: background 0.15s ease; }
  .adj-table tbody tr:hover { background: #f8fafc; }

  .adj-date {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
    color: #1e293b;
  }

  .adj-date svg { width: 13px; height: 13px; color: #94a3b8; }

  .adj-product { font-weight: 600; color: #1e293b; }

  .adj-type-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  .adj-type-badge.merma { background: #fef2f2; color: #dc2626; }
  .adj-type-badge.rotura { background: #fff7ed; color: #ea580c; }
  .adj-type-badge.conteo { background: #eff6ff; color: var(--color-primary); }
  .adj-type-badge.vencimiento { background: #fefce8; color: #ca8a04; }
  .adj-type-badge.otro { background: #f8fafc; color: #64748b; }

  .adj-qty {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    font-size: 0.875rem;
  }

  .adj-qty.positive { color: #059669; }
  .adj-qty.negative { color: #dc2626; }

  .adj-reason {
    color: #94a3b8;
    font-size: 0.75rem;
    max-width: 220px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .adj-reason.empty { color: #e2e8f0; }

  .adj-user {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #94a3b8;
    font-size: 0.75rem;
  }

  .adj-user svg { width: 12px; height: 12px; }

  /* ── Pagination ── */
  .adj-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .adj-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .adj-pager-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .adj-pager-btn {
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

  .adj-pager-btn svg { width: 16px; height: 16px; }

  .adj-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .adj-pager-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ── Empty State ── */
  .adj-empty {
    padding: 60px 32px;
    text-align: center;
    animation: adj-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  .adj-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .adj-empty-icon svg { width: 26px; height: 26px; color: #cbd5e1; }

  .adj-empty-text {
    font-size: 0.875rem;
    color: #94a3b8;
    font-weight: 500;
  }

  /* ── Loading ── */
  .adj-skel {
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
    .adj { padding: 20px 16px; }
    .adj-form-grid { grid-template-columns: 1fr; }
  }
`;

function getTypeBadgeClass(type: string): string {
  switch (type) {
    case 'MERMA': return 'merma';
    case 'ROTURA': return 'rotura';
    case 'CONTEO_FISICO': return 'conteo';
    case 'VENCIMIENTO': return 'vencimiento';
    default: return 'otro';
  }
}

const PAGE_SIZE = 10;

export default function AdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [quantityStr, setQuantityStr] = useState('');
  const [form, setForm] = useState<Omit<AdjustmentFormData, 'quantity'> & { productId: number }>({
    productId: 0,
    type: 'CONTEO_FISICO',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(0);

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

  const openNew = () => {
    setForm({ productId: 0, type: 'CONTEO_FISICO', reason: '' });
    setQuantityStr('');
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const quantity = parseInt(quantityStr) || 0;
    if (!form.productId) {
      toast.error('Selecciona un producto');
      return;
    }
    if (quantity === 0) {
      toast.error('La cantidad no puede ser 0');
      return;
    }
    setSubmitting(true);
    try {
      await inventoryApi.createAdjustment({
        productId: form.productId,
        type: form.type as AdjustmentFormData['type'],
        quantity,
        reason: form.reason || undefined,
      });
      toast.success('Ajuste registrado');
      setShowForm(false);
      fetchData();
    } catch {
      toast.error('Error al registrar ajuste');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.ceil(adjustments.length / PAGE_SIZE);
  const pageSlice = adjustments.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="adj-skel">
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
      <div className="adj">
        {/* ── Header ── */}
        <div className="adj-header">
          <div>
            <h1>Ajustes de Inventario</h1>
            <div className="adj-header-sub">
              {adjustments.length} ajuste{adjustments.length !== 1 ? 's' : ''} registrado{adjustments.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button onClick={openNew} className="adj-add-btn">
            <IconPlus />
            Nuevo Ajuste
          </button>
        </div>

        {/* ── Inline Form ── */}
        {showForm && (
          <form onSubmit={handleSubmit} className="adj-form-card">
            <div className="adj-form-header">
              <div className="adj-form-header-left">
                <div className="adj-form-icon"><IconSliders /></div>
                <span className="adj-form-title">Nuevo ajuste</span>
              </div>
              <button type="button" onClick={() => setShowForm(false)} className="adj-form-close">
                <IconX />
              </button>
            </div>

            <div className="adj-form-grid">
              <div className="adj-form-group">
                <label className="adj-form-label">
                  Producto <span className="req">*</span>
                </label>
                <select
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: Number(e.target.value) })}
                  className="adj-form-input"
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
              <div className="adj-form-group">
                <label className="adj-form-label">
                  Tipo <span className="req">*</span>
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="adj-form-input"
                >
                  {ADJUSTMENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="adj-form-group">
                <label className="adj-form-label">
                  Cantidad <span className="req">*</span>
                </label>
                <input
                  type="number"
                  value={quantityStr}
                  onChange={(e) => setQuantityStr(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  className="adj-form-input"
                  placeholder="Ej: -3 o 5"
                  required
                />
                <span className="adj-form-hint">Usa negativo para restar stock</span>
              </div>
              <div className="adj-form-group">
                <label className="adj-form-label">Motivo</label>
                <input
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="adj-form-input"
                  placeholder="Ej: Se encontraron 3 unidades extras"
                />
              </div>
            </div>

            <div className="adj-form-actions">
              <button type="submit" disabled={submitting} className="adj-form-submit">
                <IconSave />
                {submitting ? 'Guardando...' : 'Registrar'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="adj-form-cancel-btn">
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* ── Table ── */}
        {adjustments.length === 0 ? (
          <div className="adj-empty">
            <div className="adj-empty-icon"><IconSliders /></div>
            <div className="adj-empty-text">No hay ajustes registrados</div>
          </div>
        ) : (
          <div className="adj-table-wrap">
            <table className="adj-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Tipo</th>
                  <th className="right">Cantidad</th>
                  <th>Motivo</th>
                  <th>Usuario</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.map((adj) => (
                  <tr key={adj.id}>
                    <td>
                      <span className="adj-date">
                        <IconCalendar />
                        {new Date(adj.date).toLocaleDateString('es-DO')}
                      </span>
                    </td>
                    <td><span className="adj-product">{adj.product.name}</span></td>
                    <td>
                      <span className={`adj-type-badge ${getTypeBadgeClass(adj.type)}`}>
                        {ADJUSTMENT_TYPES.find((t) => t.value === adj.type)?.label || adj.type}
                      </span>
                    </td>
                    <td className="right">
                      <span className={`adj-qty ${adj.quantity > 0 ? 'positive' : 'negative'}`}>
                        {adj.quantity > 0 ? '+' : ''}{adj.quantity}
                      </span>
                    </td>
                    <td>
                      <span className={`adj-reason ${!adj.reason ? 'empty' : ''}`}>
                        {adj.reason || '--'}
                      </span>
                    </td>
                    <td>
                      <span className="adj-user">
                        <IconUser />
                        {adj.user.username}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="adj-pager">
                <span className="adj-pager-info">
                  {page * PAGE_SIZE + 1}--{Math.min((page + 1) * PAGE_SIZE, adjustments.length)} de {adjustments.length}
                </span>
                <div className="adj-pager-btns">
                  <button
                    className="adj-pager-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Anterior"
                  >
                    <IconChevronLeft />
                  </button>
                  <button
                    className="adj-pager-btn"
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
