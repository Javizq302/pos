import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { suppliersApi, Supplier, SupplierFormData } from '../../api/suppliers';
import ConfirmModal from '../../components/ConfirmModal';

/* ─── Inline SVG Icons ─── */
const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);
const IconTruck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2" />
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
    <circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const IconPhone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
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

  .suppl {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 960px;
    margin: 0 auto;
    animation: suppl-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes suppl-enter { to { opacity: 1; } }

  /* ── Header ── */
  .suppl-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .suppl-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .suppl-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  .suppl-add-btn {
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

  .suppl-add-btn svg { width: 16px; height: 16px; }

  .suppl-add-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  /* ── Inline Form Card ── */
  .suppl-form-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 24px;
    margin-bottom: 24px;
    animation: suppl-form-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(-8px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  }

  @keyframes suppl-form-in {
    to { opacity: 1; transform: translateY(0); }
  }

  .suppl-form-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f1f5f9;
  }

  .suppl-form-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .suppl-form-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: #eff6ff;
    color: var(--color-primary);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .suppl-form-icon svg { width: 18px; height: 18px; }

  .suppl-form-title {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #1e293b;
  }

  .suppl-form-close {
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

  .suppl-form-close svg { width: 16px; height: 16px; }

  .suppl-form-close:hover {
    background: #f1f5f9;
    color: #475569;
  }

  .suppl-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
  }

  .suppl-form-group {
    display: flex;
    flex-direction: column;
  }

  .suppl-form-group.full {
    grid-column: 1 / -1;
  }

  .suppl-form-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 6px;
  }

  .suppl-form-label .req {
    color: #ef4444;
    font-size: 0.625rem;
  }

  .suppl-form-input {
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

  .suppl-form-input::placeholder { color: #cbd5e1; }

  .suppl-form-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  .suppl-form-actions {
    display: flex;
    gap: 10px;
  }

  .suppl-form-submit {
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

  .suppl-form-submit svg { width: 14px; height: 14px; }

  .suppl-form-submit:hover {
    box-shadow: 0 4px 14px rgba(30, 64, 175, 0.3);
  }

  .suppl-form-cancel-btn {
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

  .suppl-form-cancel-btn:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
  }

  /* ── Table ── */
  .suppl-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
    animation: suppl-table-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  @keyframes suppl-table-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .suppl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .suppl-table thead { background: #fafbfc; }

  .suppl-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .suppl-table th.center { text-align: center; }

  .suppl-table td {
    padding: 14px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .suppl-table td.center { text-align: center; }

  .suppl-table tbody tr:last-child td { border-bottom: none; }

  .suppl-table tbody tr {
    transition: background 0.15s ease;
  }

  .suppl-table tbody tr:hover { background: #f8fafc; }

  .suppl-name {
    font-weight: 600;
    color: #1e293b;
  }

  .suppl-phone {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #64748b;
  }

  .suppl-phone svg {
    width: 13px;
    height: 13px;
    color: #94a3b8;
  }

  .suppl-phone.empty {
    color: #cbd5e1;
  }

  .suppl-notes {
    color: #94a3b8;
    font-size: 0.75rem;
    max-width: 280px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .suppl-notes.empty { color: #e2e8f0; }

  /* ── Action Buttons ── */
  .suppl-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }

  .suppl-action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .suppl-action-btn svg { width: 15px; height: 15px; }

  .suppl-action-btn.edit { color: #94a3b8; }
  .suppl-action-btn.edit:hover { background: #eff6ff; color: var(--color-primary); }

  .suppl-action-btn.delete { color: #cbd5e1; }
  .suppl-action-btn.delete:hover { background: #fef2f2; color: #ef4444; }

  /* ── Pagination ── */
  .suppl-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .suppl-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .suppl-pager-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .suppl-pager-btn {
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

  .suppl-pager-btn svg { width: 16px; height: 16px; }

  .suppl-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .suppl-pager-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  /* ── Empty State ── */
  .suppl-empty {
    padding: 60px 32px;
    text-align: center;
    animation: suppl-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  .suppl-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .suppl-empty-icon svg { width: 26px; height: 26px; color: #cbd5e1; }

  .suppl-empty-text {
    font-size: 0.875rem;
    color: #94a3b8;
    font-weight: 500;
  }

  /* ── Loading ── */
  .suppl-skel {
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

  .skel-title { width: 180px; height: 28px; }
  .skel-btn-ph { width: 170px; height: 40px; border-radius: 10px; }
  .skel-table { width: 100%; height: 280px; border-radius: 12px; }

  @media (max-width: 640px) {
    .suppl { padding: 20px 16px; }
    .suppl-form-grid { grid-template-columns: 1fr; }
  }
`;

const PAGE_SIZE = 8;

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<SupplierFormData>({ name: '', phone: '', notes: '' });
  const [deleting, setDeleting] = useState<{ id: number; name: string } | null>(null);
  const [page, setPage] = useState(0);

  const fetchSuppliers = async () => {
    try {
      const data = await suppliersApi.getAll();
      setSuppliers(data);
    } catch {
      toast.error('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', phone: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setForm({ name: s.name, phone: s.phone || '', notes: s.notes || '' });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await suppliersApi.update(editing.id, form);
        toast.success('Proveedor actualizado');
      } else {
        await suppliersApi.create(form);
        toast.success('Proveedor creado');
      }
      setShowForm(false);
      fetchSuppliers();
    } catch {
      toast.error('Error al guardar proveedor');
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await suppliersApi.remove(deleting.id);
      toast.success('Proveedor eliminado');
      fetchSuppliers();
    } catch {
      toast.error('Error al eliminar (puede tener entradas asociadas)');
    } finally {
      setDeleting(null);
    }
  };

  const totalPages = Math.ceil(suppliers.length / PAGE_SIZE);
  const pageSlice = suppliers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="suppl-skel">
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
      <div className="suppl">
        {/* ── Header ── */}
        <div className="suppl-header">
          <div>
            <h1>Proveedores</h1>
            <div className="suppl-header-sub">
              {suppliers.length} proveedor{suppliers.length !== 1 ? 'es' : ''} registrado{suppliers.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button onClick={openNew} className="suppl-add-btn">
            <IconPlus />
            Nuevo Proveedor
          </button>
        </div>

        {/* ── Inline Form ── */}
        {showForm && (
          <form onSubmit={handleSubmit} className="suppl-form-card">
            <div className="suppl-form-header">
              <div className="suppl-form-header-left">
                <div className="suppl-form-icon"><IconTruck /></div>
                <span className="suppl-form-title">
                  {editing ? 'Editar proveedor' : 'Nuevo proveedor'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="suppl-form-close"
              >
                <IconX />
              </button>
            </div>

            <div className="suppl-form-grid">
              <div className="suppl-form-group">
                <label className="suppl-form-label">
                  Nombre <span className="req">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="suppl-form-input"
                  placeholder="Nombre del proveedor"
                  required
                  autoFocus
                />
              </div>
              <div className="suppl-form-group">
                <label className="suppl-form-label">Teléfono</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="suppl-form-input"
                  placeholder="Ej: 809-555-1234"
                />
              </div>
              <div className="suppl-form-group full">
                <label className="suppl-form-label">Notas</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="suppl-form-input"
                  placeholder="Notas opcionales sobre el proveedor"
                />
              </div>
            </div>

            <div className="suppl-form-actions">
              <button type="submit" className="suppl-form-submit">
                <IconSave />
                {editing ? 'Actualizar' : 'Crear'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="suppl-form-cancel-btn"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* ── Table ── */}
        {suppliers.length === 0 ? (
          <div className="suppl-empty">
            <div className="suppl-empty-icon"><IconTruck /></div>
            <div className="suppl-empty-text">No hay proveedores registrados</div>
          </div>
        ) : (
          <div className="suppl-table-wrap">
            <table className="suppl-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Notas</th>
                  <th className="center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.map((s) => (
                  <tr key={s.id}>
                    <td><span className="suppl-name">{s.name}</span></td>
                    <td>
                      {s.phone ? (
                        <span className="suppl-phone">
                          <IconPhone />
                          {s.phone}
                        </span>
                      ) : (
                        <span className="suppl-phone empty">—</span>
                      )}
                    </td>
                    <td>
                      <span className={`suppl-notes ${!s.notes ? 'empty' : ''}`}>
                        {s.notes || '—'}
                      </span>
                    </td>
                    <td>
                      <div className="suppl-actions">
                        <button
                          onClick={() => openEdit(s)}
                          className="suppl-action-btn edit"
                          title="Editar"
                        >
                          <IconEdit />
                        </button>
                        <button
                          onClick={() => setDeleting({ id: s.id, name: s.name })}
                          className="suppl-action-btn delete"
                          title="Eliminar"
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="suppl-pager">
                <span className="suppl-pager-info">
                  {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, suppliers.length)} de {suppliers.length}
                </span>
                <div className="suppl-pager-btns">
                  <button
                    className="suppl-pager-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Anterior"
                  >
                    <IconChevronLeft />
                  </button>
                  <button
                    className="suppl-pager-btn"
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

        {/* ── Delete Modal ── */}
        {deleting && (
          <ConfirmModal
            title="Eliminar proveedor"
            message={`¿Estás seguro de eliminar "${deleting.name}"? Esta acción no se puede deshacer.`}
            onConfirm={confirmDelete}
            onCancel={() => setDeleting(null)}
          />
        )}
      </div>
    </>
  );
}
