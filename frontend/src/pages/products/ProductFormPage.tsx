import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { productsApi, ProductFormData } from '../../api/products';
import { useSettingsStore } from '../../stores/settings.store';

const UNIT_OPTIONS = [
  { value: 'unit', label: 'Unidad' },
  { value: 'kg', label: 'Kilogramo (kg)' },
  { value: 'lb', label: 'Libra (lb)' },
  { value: 'm', label: 'Metro (m)' },
  { value: 'l', label: 'Litro (l)' },
];

interface FormState {
  barcode: string;
  name: string;
  category: string;
  presentation: string;
  unitOfMeasure: string;
  price: string;
  cost: string;
  stock: string;
  stockMin: string;
  lotNumber: string;
  expirationDate: string;
  sellableByWeight: boolean;
}

const emptyForm: FormState = {
  barcode: '',
  name: '',
  category: '',
  presentation: '',
  unitOfMeasure: 'unit',
  price: '',
  cost: '',
  stock: '',
  stockMin: '',
  lotNumber: '',
  expirationDate: '',
  sellableByWeight: false,
};

/* ─── Inline SVG Icons ─── */
const IconArrowLeft = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
  </svg>
);
const IconSave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
);
const IconBarcode = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <line x1="6" y1="8" x2="6" y2="16" /><line x1="9" y1="8" x2="9" y2="16" />
    <line x1="12" y1="8" x2="12" y2="16" /><line x1="15" y1="8" x2="15" y2="16" />
    <line x1="18" y1="8" x2="18" y2="16" />
  </svg>
);
const IconTag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);
const IconDollar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);
const IconBox = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const IconInfo = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .pform {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 720px;
    margin: 0 auto;
    animation: pform-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes pform-enter {
    to { opacity: 1; }
  }

  /* ── Back link ── */
  .pform-back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #94a3b8;
    cursor: pointer;
    border: none;
    background: none;
    padding: 0;
    margin-bottom: 20px;
    transition: color 0.2s ease;
    font-family: 'Inter', sans-serif;
  }

  .pform-back svg {
    width: 16px;
    height: 16px;
  }

  .pform-back:hover {
    color: var(--color-primary);
  }

  /* ── Title ── */
  .pform-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0 0 28px 0;
  }

  /* ── Sections ── */
  .pform-section {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
    animation: pform-section-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .pform-section:nth-child(1) { animation-delay: 0.05s; }
  .pform-section:nth-child(2) { animation-delay: 0.1s; }
  .pform-section:nth-child(3) { animation-delay: 0.15s; }
  .pform-section:nth-child(4) { animation-delay: 0.2s; }
  .pform-section:nth-child(5) { animation-delay: 0.25s; }

  @keyframes pform-section-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .pform-section-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f1f5f9;
  }

  .pform-section-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .pform-section-icon svg {
    width: 16px;
    height: 16px;
  }

  .pform-section-icon.blue { background: #eff6ff; color: var(--color-primary); }
  .pform-section-icon.emerald { background: #ecfdf5; color: #059669; }
  .pform-section-icon.amber { background: #fffbeb; color: #d97706; }
  .pform-section-icon.slate { background: #f8fafc; color: #64748b; }

  .pform-section-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #334155;
    letter-spacing: -0.01em;
  }

  /* ── Form Grid ── */
  .pform-grid {
    display: grid;
    gap: 16px;
  }

  .pform-grid-2 { grid-template-columns: 1fr 1fr; }
  .pform-grid-3 { grid-template-columns: 1fr 1fr 1fr; }

  /* ── Form Group ── */
  .pform-group {
    display: flex;
    flex-direction: column;
  }

  .pform-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .pform-label .required {
    color: #ef4444;
    font-size: 0.625rem;
  }

  .pform-input {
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

  .pform-input::placeholder {
    color: #cbd5e1;
  }

  .pform-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  .pform-input:disabled {
    background: #f8fafc;
    color: #94a3b8;
  }

  select.pform-input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  /* ── Stock Info Box ── */
  .pform-stock-info {
    margin-top: 10px;
    padding: 12px 14px;
    background: #f8fafc;
    border: 1px solid #f1f5f9;
    border-radius: 8px;
    font-size: 0.75rem;
  }

  .pform-stock-row {
    display: flex;
    justify-content: space-between;
    padding: 3px 0;
    color: #64748b;
  }

  .pform-stock-row span:last-child {
    font-weight: 600;
    color: #334155;
  }

  .pform-stock-row.change span:last-child.positive { color: #059669; }
  .pform-stock-row.change span:last-child.negative { color: #dc2626; }
  .pform-stock-row.result { border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 4px; }
  .pform-stock-row.result span:last-child.negative { color: #dc2626; }

  .pform-stock-note {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #f1f5f9;
    color: #94a3b8;
    font-size: 0.6875rem;
    line-height: 1.4;
    display: flex;
    gap: 6px;
  }

  .pform-stock-note svg {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .pform-readonly-stock {
    font-size: 1.25rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 4px;
  }

  .pform-readonly-stock.negative { color: #dc2626; }

  .pform-readonly-note {
    font-size: 0.6875rem;
    color: #94a3b8;
    line-height: 1.4;
  }

  /* ── Checkbox ── */
  .pform-checkbox-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 4px;
  }

  .pform-checkbox {
    width: 18px;
    height: 18px;
    border-radius: 4px;
    accent-color: var(--color-primary);
    cursor: pointer;
  }

  .pform-checkbox-label {
    font-size: 0.8125rem;
    color: #475569;
    font-weight: 500;
    cursor: pointer;
  }

  /* ── Action Buttons ── */
  .pform-actions {
    display: flex;
    gap: 12px;
    margin-top: 8px;
    animation: pform-section-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .pform-submit {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 28px;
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

  .pform-submit svg {
    width: 16px;
    height: 16px;
  }

  .pform-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  .pform-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }

  .pform-cancel {
    display: inline-flex;
    align-items: center;
    padding: 12px 24px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.875rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    color: #64748b;
    cursor: pointer;
    background: #ffffff;
    transition: all 0.2s ease;
  }

  .pform-cancel:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #334155;
  }

  /* ── Loading Skeleton ── */
  .pform-skel {
    padding: 32px 40px;
    max-width: 720px;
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

  .skel-back { width: 100px; height: 16px; margin-bottom: 20px; }
  .skel-h1 { width: 200px; height: 28px; margin-bottom: 28px; }
  .skel-card { width: 100%; height: 140px; border-radius: 14px; margin-bottom: 20px; }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .pform { padding: 20px 16px; }
    .pform-grid-2, .pform-grid-3 { grid-template-columns: 1fr; }
  }
`;

/* ── Spinner ── */
const Spinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" style={{ animation: 'spin 0.7s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); transform-origin: center; } }`}</style>
  </svg>
);

export default function ProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [originalStock, setOriginalStock] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const directStockEdit = useSettingsStore(
    (s) => s.settings?.moduleDirectStockEdit !== false,
  );

  useEffect(() => {
    if (!id) return;
    productsApi
      .getById(Number(id))
      .then((p) => {
        setOriginalStock(p.stock);
        setForm({
          barcode: p.barcode,
          name: p.name,
          category: p.category,
          presentation: p.presentation || '',
          unitOfMeasure: p.unitOfMeasure,
          price: String(Number(p.price)),
          cost: String(Number(p.cost)),
          stock: String(p.stock),
          stockMin: String(p.stockMin),
          lotNumber: p.lotNumber || '',
          expirationDate: p.expirationDate
            ? p.expirationDate.split('T')[0]
            : '',
          sellableByWeight: p.sellableByWeight,
        });
      })
      .catch(() => toast.error('Error al cargar producto'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const target = e.target;
    const value =
      target.type === 'checkbox'
        ? (target as HTMLInputElement).checked
        : target.value;
    setForm((prev) => ({ ...prev, [target.name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload: any = {
      ...form,
      price: parseFloat(form.price) || 0,
      cost: parseFloat(form.cost) || 0,
      stock: parseInt(form.stock) || 0,
      stockMin: parseInt(form.stockMin) || 0,
      presentation: form.presentation || undefined,
      lotNumber: form.lotNumber || undefined,
      expirationDate: form.expirationDate || undefined,
    };

    // If direct stock edit is disabled and we're editing, don't send stock
    if (isEditing && !directStockEdit) {
      delete payload.stock;
    }

    try {
      if (isEditing) {
        await productsApi.update(Number(id), payload);
        toast.success('Producto actualizado');
      } else {
        await productsApi.create(payload);
        toast.success('Producto creado');
      }
      navigate('/products');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const stockNum = parseInt(form.stock) || 0;
  const stockDiff = stockNum - originalStock;

  if (fetching) {
    return (
      <>
        <style>{styles}</style>
        <div className="pform-skel">
          <div className="skel skel-back" />
          <div className="skel skel-h1" />
          <div className="skel skel-card" />
          <div className="skel skel-card" />
          <div className="skel skel-card" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="pform">
        {/* ── Back ── */}
        <button className="pform-back" onClick={() => navigate('/products')}>
          <IconArrowLeft /> Volver a productos
        </button>

        <h1 className="pform-title">
          {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
        </h1>

        <form onSubmit={handleSubmit}>
          {/* ── Section: Identification ── */}
          <div className="pform-section">
            <div className="pform-section-header">
              <div className="pform-section-icon blue"><IconBarcode /></div>
              <span className="pform-section-title">Identificación</span>
            </div>
            <div className="pform-grid pform-grid-2">
              <div className="pform-group">
                <label className="pform-label">
                  Código de barras <span className="required">*</span>
                </label>
                <input
                  name="barcode"
                  value={form.barcode}
                  onChange={handleChange}
                  className="pform-input"
                  required
                />
              </div>
              <div className="pform-group">
                <label className="pform-label">
                  Nombre <span className="required">*</span>
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="pform-input"
                  required
                />
              </div>
            </div>
            <div className="pform-grid pform-grid-2" style={{ marginTop: 16 }}>
              <div className="pform-group">
                <label className="pform-label">
                  Categoría <span className="required">*</span>
                </label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="pform-input"
                  required
                />
              </div>
              <div className="pform-group">
                <label className="pform-label">Presentación</label>
                <input
                  name="presentation"
                  value={form.presentation}
                  onChange={handleChange}
                  placeholder="Ej: botella 750ml, caja 12u"
                  className="pform-input"
                />
              </div>
            </div>
          </div>

          {/* ── Section: Pricing ── */}
          <div className="pform-section">
            <div className="pform-section-header">
              <div className="pform-section-icon emerald"><IconDollar /></div>
              <span className="pform-section-title">Precios</span>
            </div>
            <div className="pform-grid pform-grid-3">
              <div className="pform-group">
                <label className="pform-label">
                  Precio <span className="required">*</span>
                </label>
                <input
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  className="pform-input"
                  required
                />
              </div>
              <div className="pform-group">
                <label className="pform-label">
                  Costo <span className="required">*</span>
                </label>
                <input
                  name="cost"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.cost}
                  onChange={handleChange}
                  className="pform-input"
                  required
                />
              </div>
              <div className="pform-group">
                <label className="pform-label">Unidad de medida</label>
                <select
                  name="unitOfMeasure"
                  value={form.unitOfMeasure}
                  onChange={handleChange}
                  className="pform-input"
                >
                  {UNIT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Section: Stock ── */}
          <div className="pform-section">
            <div className="pform-section-header">
              <div className="pform-section-icon amber"><IconBox /></div>
              <span className="pform-section-title">Inventario</span>
            </div>
            <div className="pform-grid pform-grid-2">
              {isEditing && !directStockEdit ? (
                <div className="pform-group">
                  <label className="pform-label">Stock actual</label>
                  <div className={`pform-readonly-stock ${originalStock < 0 ? 'negative' : ''}`}>
                    {originalStock}
                  </div>
                  <p className="pform-readonly-note">
                    Para modificar el stock, usa Entradas de mercancía o Ajustes de inventario.
                  </p>
                </div>
              ) : (
                <div className="pform-group">
                  <label className="pform-label">Stock</label>
                  <input
                    name="stock"
                    type="number"
                    value={form.stock}
                    onChange={handleChange}
                    className="pform-input"
                  />
                  {isEditing && (
                    <div className="pform-stock-info">
                      <div className="pform-stock-row">
                        <span>Stock registrado:</span>
                        <span className={originalStock < 0 ? 'negative' : ''}>{originalStock}</span>
                      </div>
                      {stockDiff !== 0 && (
                        <div className="pform-stock-row change">
                          <span>Cambio:</span>
                          <span className={stockDiff > 0 ? 'positive' : 'negative'}>
                            {stockDiff > 0 ? '+' : ''}{stockDiff}
                          </span>
                        </div>
                      )}
                      <div className="pform-stock-row result">
                        <span>Stock resultante:</span>
                        <span className={stockNum < 0 ? 'negative' : ''}>
                          {stockNum}
                        </span>
                      </div>
                      <div className="pform-stock-note">
                        <IconInfo />
                        <span>Este valor reemplaza el stock actual. No se genera registro en ajustes de inventario.</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div className="pform-group">
                <label className="pform-label">Stock mínimo</label>
                <input
                  name="stockMin"
                  type="number"
                  min="0"
                  value={form.stockMin}
                  onChange={handleChange}
                  className="pform-input"
                />
              </div>
            </div>
          </div>

          {/* ── Section: Optional Fields ── */}
          <div className="pform-section">
            <div className="pform-section-header">
              <div className="pform-section-icon slate"><IconTag /></div>
              <span className="pform-section-title">Campos opcionales</span>
            </div>
            <div className="pform-grid pform-grid-2">
              <div className="pform-group">
                <label className="pform-label">Número de lote</label>
                <input
                  name="lotNumber"
                  value={form.lotNumber}
                  onChange={handleChange}
                  className="pform-input"
                />
              </div>
              <div className="pform-group">
                <label className="pform-label">Fecha de vencimiento</label>
                <input
                  name="expirationDate"
                  type="date"
                  value={form.expirationDate}
                  onChange={handleChange}
                  className="pform-input"
                />
              </div>
            </div>
            <div className="pform-checkbox-wrap" style={{ marginTop: 16 }}>
              <input
                id="sellableByWeight"
                name="sellableByWeight"
                type="checkbox"
                checked={form.sellableByWeight}
                onChange={handleChange}
                className="pform-checkbox"
              />
              <label htmlFor="sellableByWeight" className="pform-checkbox-label">
                Vendible por peso (granel)
              </label>
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="pform-actions">
            <button type="submit" disabled={loading} className="pform-submit">
              {loading ? <Spinner /> : <IconSave />}
              {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear producto'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="pform-cancel"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
