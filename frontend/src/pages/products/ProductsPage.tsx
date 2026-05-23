import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { productsApi, Product } from '../../api/products';
import ConfirmModal from '../../components/ConfirmModal';

/* ─── Inline SVG Icons ─── */
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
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
const IconPackage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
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

  .prods {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 1200px;
    margin: 0 auto;
    animation: prods-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes prods-enter {
    to { opacity: 1; }
  }

  /* ── Header ── */
  .prods-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  .prods-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .prods-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  .prods-add-btn {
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

  .prods-add-btn svg {
    width: 16px;
    height: 16px;
  }

  .prods-add-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(30, 64, 175, 0.35);
  }

  .prods-add-btn:active {
    transform: translateY(0);
  }

  /* ── Search ── */
  .prods-search-wrap {
    position: relative;
    margin-bottom: 24px;
  }

  .prods-search-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #94a3b8;
    pointer-events: none;
    transition: color 0.2s;
  }

  .prods-search-icon svg {
    width: 17px;
    height: 17px;
  }

  .prods-search {
    width: 100%;
    padding: 11px 14px 11px 42px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.875rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    transition: all 0.2s ease;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  }

  .prods-search::placeholder {
    color: #94a3b8;
  }

  .prods-search:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  /* ── Table Wrapper ── */
  .prods-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
    animation: prods-table-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  @keyframes prods-table-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .prods-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .prods-table thead {
    background: #fafbfc;
  }

  .prods-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
  }

  .prods-table th.right { text-align: right; }
  .prods-table th.center { text-align: center; }

  .prods-table td {
    padding: 13px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .prods-table td.right { text-align: right; }
  .prods-table td.center { text-align: center; }

  .prods-table tbody tr:last-child td { border-bottom: none; }

  .prods-table tbody tr {
    transition: background 0.15s ease;
  }

  .prods-table tbody tr:hover {
    background: #f8fafc;
  }

  .prods-barcode {
    font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
    font-size: 0.75rem;
    color: #64748b;
    background: #f1f5f9;
    padding: 3px 8px;
    border-radius: 4px;
  }

  .prods-name {
    font-weight: 600;
    color: #1e293b;
  }

  .prods-pres {
    font-size: 0.6875rem;
    color: #94a3b8;
    margin-left: 6px;
    font-weight: 400;
  }

  .prods-category {
    display: inline-flex;
    padding: 3px 10px;
    border-radius: 20px;
    background: #f1f5f9;
    color: #64748b;
    font-size: 0.6875rem;
    font-weight: 500;
  }

  .prods-money {
    font-variant-numeric: tabular-nums;
    font-weight: 500;
    color: #334155;
  }

  .prods-stock {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .prods-stock.low {
    color: #dc2626;
  }

  .prods-stock.ok {
    color: #475569;
  }

  /* ── Action Buttons ── */
  .prods-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
  }

  .prods-action-btn {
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

  .prods-action-btn svg {
    width: 15px;
    height: 15px;
  }

  .prods-action-btn.edit {
    color: #94a3b8;
  }

  .prods-action-btn.edit:hover {
    background: #eff6ff;
    color: var(--color-primary);
  }

  .prods-action-btn.delete {
    color: #cbd5e1;
  }

  .prods-action-btn.delete:hover {
    background: #fef2f2;
    color: #ef4444;
  }

  /* ── Empty State ── */
  .prods-empty {
    padding: 60px 32px;
    text-align: center;
    animation: prods-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  .prods-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .prods-empty-icon svg {
    width: 26px;
    height: 26px;
    color: #cbd5e1;
  }

  .prods-empty-text {
    font-size: 0.875rem;
    color: #94a3b8;
    font-weight: 500;
  }

  /* ── Pagination ── */
  .prods-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .prods-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .prods-pager-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .prods-pager-btn {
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

  .prods-pager-btn svg {
    width: 16px;
    height: 16px;
  }

  .prods-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .prods-pager-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  /* ── Loading Skeleton ── */
  .prods-skel {
    padding: 32px 40px;
    max-width: 1200px;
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
    gap: 16px;
    margin-bottom: 32px;
    align-items: center;
    justify-content: space-between;
  }

  .skel-title { width: 160px; height: 28px; }
  .skel-btn-ph { width: 160px; height: 40px; border-radius: 10px; }
  .skel-search { width: 100%; height: 42px; margin-bottom: 24px; border-radius: 10px; }
  .skel-table { width: 100%; height: 320px; border-radius: 12px; }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .prods { padding: 20px 16px; }
    .prods-table th:nth-child(5),
    .prods-table td:nth-child(5) { display: none; }
  }
`;

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const navigate = useNavigate();

  const fetchProducts = useCallback(async () => {
    try {
      const data = await productsApi.getAll(search || undefined);
      setProducts(data);
    } catch {
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeout);
  }, [fetchProducts]);

  // Reset to first page when search changes
  useEffect(() => {
    setPage(0);
  }, [search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productsApi.remove(deleteTarget.id);
      toast.success('Producto eliminado');
      setDeleteTarget(null);
      fetchProducts();
    } catch {
      toast.error('Error al eliminar producto');
    }
  };

  const totalPages = Math.ceil(products.length / PAGE_SIZE);
  const pageSlice = products.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="prods-skel">
          <div className="skel-row">
            <div className="skel skel-title" />
            <div className="skel skel-btn-ph" />
          </div>
          <div className="skel skel-search" />
          <div className="skel skel-table" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="prods">
        {/* ── Header ── */}
        <div className="prods-header">
          <div>
            <h1>Productos</h1>
            <div className="prods-header-sub">
              {products.length} producto{products.length !== 1 ? 's' : ''} registrado{products.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button onClick={() => navigate('/products/new')} className="prods-add-btn">
            <IconPlus />
            Nuevo Producto
          </button>
        </div>

        {/* ── Search ── */}
        <div className="prods-search-wrap">
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="prods-search"
          />
          <span className="prods-search-icon"><IconSearch /></span>
        </div>

        {/* ── Table ── */}
        {products.length === 0 ? (
          <div className="prods-empty">
            <div className="prods-empty-icon"><IconPackage /></div>
            <div className="prods-empty-text">
              {search ? 'No se encontraron productos' : 'Aún no hay productos registrados'}
            </div>
          </div>
        ) : (
          <div className="prods-table-wrap">
            <table className="prods-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th className="right">Precio</th>
                  <th className="right">Costo</th>
                  <th className="right">Stock</th>
                  <th className="center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.map((p) => (
                  <tr key={p.id}>
                    <td><span className="prods-barcode">{p.barcode}</span></td>
                    <td>
                      <span className="prods-name">{p.name}</span>
                      {p.presentation && (
                        <span className="prods-pres">{p.presentation}</span>
                      )}
                    </td>
                    <td><span className="prods-category">{p.category}</span></td>
                    <td className="right prods-money">{Number(p.price).toFixed(2)}</td>
                    <td className="right prods-money">{Number(p.cost).toFixed(2)}</td>
                    <td className="right">
                      <span className={`prods-stock ${p.stock <= p.stockMin ? 'low' : 'ok'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      <div className="prods-actions">
                        <button
                          onClick={() => navigate(`/products/${p.id}/edit`)}
                          className="prods-action-btn edit"
                          title="Editar"
                        >
                          <IconEdit />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: p.id, name: p.name })}
                          className="prods-action-btn delete"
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
              <div className="prods-pager">
                <span className="prods-pager-info">
                  {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, products.length)} de {products.length}
                </span>
                <div className="prods-pager-btns">
                  <button
                    className="prods-pager-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Anterior"
                  >
                    <IconChevronLeft />
                  </button>
                  <button
                    className="prods-pager-btn"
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

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <ConfirmModal
          title="Eliminar producto"
          message={`¿Estás seguro de que deseas eliminar "${deleteTarget.name}"? Esta acción no se puede deshacer.`}
          confirmLabel="Eliminar"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
