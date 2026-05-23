import { useEffect, useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { settingsApi, Settings, UpdateSettingsData } from '../api/settings';
import { useSettingsStore } from '../stores/settings.store';

/* ─── Inline SVG Icons ─── */
const IconBuilding = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
    <path d="M9 22v-4h6v4" /><line x1="8" y1="6" x2="10" y2="6" />
    <line x1="14" y1="6" x2="16" y2="6" /><line x1="8" y1="10" x2="10" y2="10" />
    <line x1="14" y1="10" x2="16" y2="10" /><line x1="8" y1="14" x2="10" y2="14" />
    <line x1="14" y1="14" x2="16" y2="14" />
  </svg>
);
const IconReceipt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z" />
    <line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="16" x2="12" y2="16" />
  </svg>
);
const IconEye = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const IconSave = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
);

/* ─── Spinner ─── */
const Spinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" style={{ animation: 'spin 0.7s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); transform-origin: center; } }`}</style>
  </svg>
);

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  .sett {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 760px;
    margin: 0 auto;
    animation: sett-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes sett-enter { to { opacity: 1; } }

  /* ── Header ── */
  .sett-header {
    margin-bottom: 32px;
  }

  .sett-header h1 {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0 0 4px 0;
  }

  .sett-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
  }

  /* ── Sections ── */
  .sett-section {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 20px;
    animation: sett-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sett-section:nth-child(1) { animation-delay: 0.05s; }
  .sett-section:nth-child(2) { animation-delay: 0.1s; }
  .sett-section:nth-child(3) { animation-delay: 0.15s; }

  @keyframes sett-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .sett-section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f1f5f9;
  }

  .sett-section-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sett-section-icon svg { width: 18px; height: 18px; }

  .sett-section-icon.blue { background: #eff6ff; color: var(--color-primary); }
  .sett-section-icon.amber { background: #fffbeb; color: #d97706; }
  .sett-section-icon.slate { background: #f8fafc; color: #64748b; }

  .sett-section-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #334155;
  }

  .sett-section-desc {
    font-size: 0.6875rem;
    color: #94a3b8;
    margin-top: 1px;
  }

  /* ── Form Grid ── */
  .sett-grid {
    display: grid;
    gap: 16px;
  }

  .sett-grid-2 { grid-template-columns: 1fr 1fr; }

  .sett-group {
    display: flex;
    flex-direction: column;
  }

  .sett-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
  }

  .sett-input {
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

  .sett-input::placeholder { color: #cbd5e1; }

  .sett-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  .sett-input.sm {
    max-width: 240px;
  }

  /* ── Receipt Preview ── */
  .sett-preview {
    background: #fafbfc;
    border: 1px solid #f1f5f9;
    border-radius: 10px;
    padding: 28px 32px;
    text-align: center;
    font-family: 'Courier New', 'Courier', monospace;
    font-size: 0.8125rem;
    color: #475569;
    position: relative;
    overflow: hidden;
  }

  .sett-preview::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--color-primary), var(--color-primary-hover));
    opacity: 0.4;
  }

  .sett-preview-biz {
    font-size: 1rem;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .sett-preview-line {
    color: #64748b;
    font-size: 0.75rem;
    line-height: 1.5;
  }

  .sett-preview-sep {
    border: none;
    border-top: 1px dashed #d1d5db;
    margin: 10px 0;
  }

  .sett-preview-item {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: #475569;
    padding: 2px 0;
  }

  .sett-preview-total {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
    font-weight: 700;
    color: #0f172a;
    padding: 2px 0;
  }

  .sett-preview-footer {
    font-size: 0.6875rem;
    color: #94a3b8;
    font-style: italic;
    margin-top: 2px;
  }

  /* ── Submit ── */
  .sett-actions {
    margin-top: 8px;
    animation: sett-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sett-submit {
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

  .sett-submit svg { width: 16px; height: 16px; }

  .sett-submit:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  .sett-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }

  /* ── Loading ── */
  .sett-skel {
    padding: 32px 40px;
    max-width: 760px;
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

  .skel-h1 { width: 260px; height: 28px; margin-bottom: 32px; }
  .skel-card { width: 100%; height: 140px; border-radius: 14px; margin-bottom: 20px; }
  .skel-card-lg { width: 100%; height: 220px; border-radius: 14px; margin-bottom: 20px; }

  @media (max-width: 640px) {
    .sett { padding: 20px 16px; }
    .sett-grid-2 { grid-template-columns: 1fr; }
  }
`;

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [form, setForm] = useState<UpdateSettingsData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fetchGlobalSettings = useSettingsStore((s) => s.fetchSettings);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const businessName = useSettingsStore((s) => s.settings?.businessName || 'Mi Negocio');

  useEffect(() => {
    settingsApi
      .get()
      .then((data) => {
        setSettings(data);
        setForm({
          address: data.address || '',
          phone: data.phone || '',
          rnc: data.rnc || '',
          receiptFooter: data.receiptFooter,
        });
      })
      .catch(() => toast.error('Error al cargar configuracion'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await settingsApi.update(form);
      setSettings(updated);
      await fetchGlobalSettings();
      toast.success('Configuracion guardada');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="sett-skel">
          <div className="skel skel-h1" />
          <div className="skel skel-card" />
          <div className="skel skel-card" />
          <div className="skel skel-card-lg" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="sett">
        {/* ── Header ── */}
        <div className="sett-header">
          <h1>Configuración</h1>
          <div className="sett-header-sub">
            Personaliza los datos de tu negocio y el comprobante de venta
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* ── Section: Business Info ── */}
          <div className="sett-section">
            <div className="sett-section-header">
              <div className="sett-section-icon blue"><IconBuilding /></div>
              <div>
                <div className="sett-section-title">Datos del negocio</div>
                <div className="sett-section-desc">Información que aparecerá en los comprobantes</div>
              </div>
            </div>
            <div className="sett-grid sett-grid-2">
              <div className="sett-group">
                <label className="sett-label">Dirección</label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className="sett-input"
                  placeholder="Dirección del negocio"
                />
              </div>
              <div className="sett-group">
                <label className="sett-label">Teléfono</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="sett-input"
                  placeholder="Ej: 809-555-1234"
                />
              </div>
            </div>
            <div className="sett-grid" style={{ marginTop: 16 }}>
              <div className="sett-group">
                <label className="sett-label">RNC (opcional)</label>
                <input
                  name="rnc"
                  value={form.rnc}
                  onChange={handleChange}
                  className="sett-input sm"
                  placeholder="Ej: 130-12345-6"
                />
              </div>
            </div>
          </div>

          {/* ── Section: Receipt ── */}
          <div className="sett-section">
            <div className="sett-section-header">
              <div className="sett-section-icon amber"><IconReceipt /></div>
              <div>
                <div className="sett-section-title">Comprobante</div>
                <div className="sett-section-desc">Mensaje personalizado al pie del recibo</div>
              </div>
            </div>
            <div className="sett-grid">
              <div className="sett-group">
                <label className="sett-label">Mensaje al pie del comprobante</label>
                <input
                  name="receiptFooter"
                  value={form.receiptFooter}
                  onChange={handleChange}
                  className="sett-input"
                  placeholder="Ej: ¡Gracias por su compra!"
                />
              </div>
            </div>
          </div>

          {/* ── Section: Preview ── */}
          <div className="sett-section">
            <div className="sett-section-header">
              <div className="sett-section-icon slate"><IconEye /></div>
              <div>
                <div className="sett-section-title">Vista previa</div>
                <div className="sett-section-desc">Así se verá tu comprobante impreso</div>
              </div>
            </div>
            <div className="sett-preview">
              <div className="sett-preview-biz">{businessName}</div>
              {form.address && <div className="sett-preview-line">{form.address}</div>}
              {form.phone && <div className="sett-preview-line">{form.phone}</div>}
              {form.rnc && <div className="sett-preview-line">RNC: {form.rnc}</div>}

              <hr className="sett-preview-sep" />

              <div className="sett-preview-item">
                <span>Producto ejemplo x1</span>
                <span>{currency}100.00</span>
              </div>
              <div className="sett-preview-item">
                <span>Otro producto x2</span>
                <span>{currency}50.00</span>
              </div>

              <hr className="sett-preview-sep" />

              <div className="sett-preview-total">
                <span>TOTAL</span>
                <span>{currency}150.00</span>
              </div>

              <hr className="sett-preview-sep" />

              {form.receiptFooter && (
                <div className="sett-preview-footer">{form.receiptFooter}</div>
              )}
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="sett-actions">
            <button type="submit" disabled={saving} className="sett-submit">
              {saving ? <Spinner /> : <IconSave />}
              {saving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
