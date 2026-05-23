import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { inventoryApi, StockEntryFormData } from '../../api/inventory';
import { productsApi, Product } from '../../api/products';
import { suppliersApi, Supplier } from '../../api/suppliers';
import { useSettingsStore } from '../../stores/settings.store';

interface EntryLine {
  productId: number;
  productName: string;
  quantity: string;
  unitCost: string;
}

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
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconTruck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const IconPackage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const IconDollar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .sef {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 780px;
    margin: 0 auto;
    animation: sef-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes sef-enter { to { opacity: 1; } }

  /* ── Back link ── */
  .sef-back {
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

  .sef-back svg { width: 16px; height: 16px; }
  .sef-back:hover { color: var(--color-primary); }

  .sef-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0 0 28px 0;
  }

  /* ── Sections ── */
  .sef-section {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
    animation: sef-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sef-section:nth-child(1) { animation-delay: 0.05s; }
  .sef-section:nth-child(2) { animation-delay: 0.1s; }
  .sef-section:nth-child(3) { animation-delay: 0.15s; }

  @keyframes sef-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .sef-section-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid #f1f5f9;
  }

  .sef-section-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sef-section-icon svg { width: 16px; height: 16px; }
  .sef-section-icon.blue { background: #eff6ff; color: var(--color-primary); }
  .sef-section-icon.emerald { background: #ecfdf5; color: #059669; }
  .sef-section-icon.amber { background: #fffbeb; color: #d97706; }

  .sef-section-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #334155;
    letter-spacing: -0.01em;
  }

  /* ── Form grid ── */
  .sef-grid {
    display: grid;
    gap: 16px;
  }

  .sef-grid-2 { grid-template-columns: 1fr 1fr; }

  .sef-group {
    display: flex;
    flex-direction: column;
  }

  .sef-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
  }

  .sef-input {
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

  .sef-input::placeholder { color: #cbd5e1; }

  .sef-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  select.sef-input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  /* ── Add product bar ── */
  .sef-add-bar {
    display: flex;
    gap: 10px;
  }

  .sef-add-bar-input-wrap {
    flex: 1;
    position: relative;
  }

  .sef-add-bar-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: #94a3b8;
  }

  .sef-add-bar-icon svg { width: 16px; height: 16px; }

  .sef-add-bar-input {
    width: 100%;
    padding: 10px 14px 10px 38px;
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

  .sef-add-bar-input::placeholder { color: #cbd5e1; }

  .sef-add-bar-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  .sef-add-bar-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 18px;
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
    flex-shrink: 0;
  }

  .sef-add-bar-btn svg { width: 14px; height: 14px; }

  .sef-add-bar-btn:hover {
    box-shadow: 0 4px 14px rgba(30, 64, 175, 0.3);
  }

  /* ── Lines table ── */
  .sef-lines-wrap {
    margin-top: 20px;
    border: 1px solid #f1f5f9;
    border-radius: 10px;
    overflow: hidden;
  }

  .sef-lines {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .sef-lines thead { background: #fafbfc; }

  .sef-lines th {
    padding: 10px 14px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .sef-lines th.right { text-align: right; }
  .sef-lines th.center { text-align: center; }

  .sef-lines td {
    padding: 12px 14px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .sef-lines td.right { text-align: right; }
  .sef-lines td.center { text-align: center; }

  .sef-lines tbody tr:last-child td { border-bottom: none; }
  .sef-lines tbody tr { transition: background 0.15s ease; animation: sef-row-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .sef-lines tbody tr:hover { background: #f8fafc; }

  @keyframes sef-row-in {
    from { opacity: 0; transform: translateX(-8px); }
    to { opacity: 1; transform: translateX(0); }
  }

  .sef-line-name {
    font-weight: 600;
    color: #1e293b;
  }

  .sef-line-input {
    width: 90px;
    padding: 6px 10px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 0.8125rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    text-align: right;
    transition: all 0.2s ease;
    box-sizing: border-box;
  }

  .sef-line-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2px rgba(30, 64, 175, 0.08);
  }

  .sef-line-subtotal {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: #1e293b;
  }

  .sef-remove-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #cbd5e1;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .sef-remove-btn svg { width: 15px; height: 15px; }
  .sef-remove-btn:hover { background: #fef2f2; color: #ef4444; }

  /* ── Footer total ── */
  .sef-lines-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    padding: 14px;
    background: #fafbfc;
    border-top: 1px solid #f1f5f9;
  }

  .sef-lines-footer-label {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #64748b;
  }

  .sef-lines-footer-value {
    font-size: 1.125rem;
    font-weight: 800;
    color: var(--color-primary);
    font-variant-numeric: tabular-nums;
  }

  /* ── Empty lines ── */
  .sef-lines-empty {
    padding: 40px 16px;
    text-align: center;
    color: #94a3b8;
    font-size: 0.8125rem;
  }

  .sef-lines-empty-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 10px;
  }

  .sef-lines-empty-icon svg { width: 20px; height: 20px; color: #cbd5e1; }

  /* ── Actions ── */
  .sef-actions {
    display: flex;
    gap: 12px;
    margin-top: 8px;
    animation: sef-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.25s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sef-submit {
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

  .sef-submit svg { width: 16px; height: 16px; }

  .sef-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  .sef-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }

  .sef-cancel {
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

  .sef-cancel:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #334155;
  }

  /* ── Spinner ── */
  @keyframes sef-spin { to { transform: rotate(360deg); } }

  /* ── Responsive ── */
  @media (max-width: 640px) {
    .sef { padding: 20px 16px; }
    .sef-grid-2 { grid-template-columns: 1fr; }
    .sef-add-bar { flex-direction: column; }
  }
`;

const Spinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" style={{ animation: 'sef-spin 0.7s linear infinite' }} />
  </svg>
);

export default function StockEntryFormPage() {
  const navigate = useNavigate();
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supplierId, setSupplierId] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<EntryLine[]>([]);
  const [loading, setLoading] = useState(false);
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
        quantity: '1',
        unitCost: String(Number(product.cost)),
      },
    ]);
    setSearchBarcode('');
  };

  const updateLine = (index: number, field: 'quantity' | 'unitCost', value: string) => {
    setLines(lines.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const totalCost = lines.reduce((sum, l) => sum + (parseInt(l.quantity) || 0) * (parseFloat(l.unitCost) || 0), 0);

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
        quantity: parseInt(l.quantity) || 0,
        unitCost: parseFloat(l.unitCost) || 0,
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
    <>
      <style>{styles}</style>
      <div className="sef">
        {/* ── Back ── */}
        <button className="sef-back" onClick={() => navigate('/inventory/entries')}>
          <IconArrowLeft /> Volver a entradas
        </button>

        <h1 className="sef-title">Nueva Entrada de Mercancia</h1>

        <form onSubmit={handleSubmit}>
          {/* ── Section: Info ── */}
          <div className="sef-section">
            <div className="sef-section-header">
              <div className="sef-section-icon blue"><IconTruck /></div>
              <span className="sef-section-title">Informacion general</span>
            </div>
            <div className="sef-grid sef-grid-2">
              <div className="sef-group">
                <label className="sef-label">Proveedor</label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : '')}
                  className="sef-input"
                >
                  <option value="">Sin proveedor</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="sef-group">
                <label className="sef-label">Notas</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="sef-input"
                  placeholder="Factura #, referencia, etc."
                />
              </div>
            </div>
          </div>

          {/* ── Section: Products ── */}
          <div className="sef-section">
            <div className="sef-section-header">
              <div className="sef-section-icon amber"><IconPackage /></div>
              <span className="sef-section-title">Productos</span>
            </div>

            {/* Add product bar */}
            <div className="sef-add-bar">
              <div className="sef-add-bar-input-wrap">
                <span className="sef-add-bar-icon"><IconSearch /></span>
                <input
                  value={searchBarcode}
                  onChange={(e) => setSearchBarcode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); addLine(); }
                  }}
                  placeholder="Codigo de barras o nombre del producto"
                  className="sef-add-bar-input"
                />
              </div>
              <button type="button" onClick={addLine} className="sef-add-bar-btn">
                <IconPlus />
                Agregar
              </button>
            </div>

            {/* Lines table */}
            {lines.length > 0 ? (
              <div className="sef-lines-wrap">
                <table className="sef-lines">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th className="right">Cantidad</th>
                      <th className="right">Costo Unit.</th>
                      <th className="right">Subtotal</th>
                      <th className="center" style={{ width: 44 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line, i) => {
                      const qty = parseInt(line.quantity) || 0;
                      const cost = parseFloat(line.unitCost) || 0;
                      return (
                        <tr key={line.productId}>
                          <td><span className="sef-line-name">{line.productName}</span></td>
                          <td className="right">
                            <input
                              type="number"
                              min="1"
                              value={line.quantity}
                              onChange={(e) => updateLine(i, 'quantity', e.target.value)}
                              onFocus={(e) => e.target.select()}
                              className="sef-line-input"
                            />
                          </td>
                          <td className="right">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={line.unitCost}
                              onChange={(e) => updateLine(i, 'unitCost', e.target.value)}
                              onFocus={(e) => e.target.select()}
                              className="sef-line-input"
                            />
                          </td>
                          <td className="right">
                            <span className="sef-line-subtotal">
                              {currency}{(qty * cost).toFixed(2)}
                            </span>
                          </td>
                          <td className="center">
                            <button type="button" onClick={() => removeLine(i)} className="sef-remove-btn">
                              <IconTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="sef-lines-footer">
                  <span className="sef-lines-footer-label">Total:</span>
                  <span className="sef-lines-footer-value">{currency}{totalCost.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <div className="sef-lines-empty">
                <div className="sef-lines-empty-icon"><IconPackage /></div>
                <div>Busca y agrega productos a esta entrada</div>
              </div>
            )}
          </div>

          {/* ── Actions ── */}
          <div className="sef-actions">
            <button type="submit" disabled={loading || lines.length === 0} className="sef-submit">
              {loading ? <Spinner /> : <IconSave />}
              {loading ? 'Guardando...' : 'Registrar Entrada'}
            </button>
            <button type="button" onClick={() => navigate('/inventory/entries')} className="sef-cancel">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
