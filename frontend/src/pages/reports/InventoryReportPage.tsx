import { useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import { reportsApi, InventoryItem } from '../../api/reports';
import { useSettingsStore } from '../../stores/settings.store';
import { exportPdf } from '../../utils/pdfExport';
import { exportExcel } from '../../utils/excelExport';

/* ── Inline SVG Icons ── */
const IconPackage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16.5 9.4l-9-5.19" /><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);
const IconDollar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);
const IconTrendingUp = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);
const IconLayers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
  </svg>
);
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconAlertTriangle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const IconChevronUp = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);
const IconChevronDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const IconChevronsUpDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="7 15 12 20 17 15" /><polyline points="7 9 12 4 17 9" />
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
const IconDownload = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const IconFileExcel = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

/* ── Styles ── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .iv {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 1100px;
    margin: 0 auto;
    animation: iv-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes iv-enter { to { opacity: 1; } }
  @keyframes iv-up { to { opacity: 1; transform: translateY(0); } }

  /* ── Header ── */
  .iv-header { margin-bottom: 28px; }

  .iv-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .iv-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  /* ── Summary Cards ── */
  .iv-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  .iv-card {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    padding: 20px;
    display: flex;
    align-items: flex-start;
    gap: 14px;
    animation: iv-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .iv-card:nth-child(1) { animation-delay: 0.08s; }
  .iv-card:nth-child(2) { animation-delay: 0.12s; }
  .iv-card:nth-child(3) { animation-delay: 0.16s; }
  .iv-card:nth-child(4) { animation-delay: 0.20s; }

  .iv-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .iv-card-icon svg { width: 20px; height: 20px; }

  .iv-card-label {
    font-size: 0.75rem;
    font-weight: 500;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 4px;
  }

  .iv-card-value {
    font-size: 1.375rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.02em;
  }

  /* ── Filter Bar ── */
  .iv-filters {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 24px;
    padding: 16px 20px;
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    animation: iv-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.22s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .iv-search-box {
    position: relative;
    flex: 1;
    min-width: 200px;
  }

  .iv-search-box svg {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    color: #94a3b8;
  }

  .iv-search-box input {
    width: 100%;
    padding: 9px 12px 9px 36px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.8125rem;
    font-family: inherit;
    color: #0f172a;
    background: #f8fafc;
    transition: all 0.2s;
  }

  .iv-search-box input:focus {
    outline: none;
    border-color: var(--color-primary, #6366f1);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
    background: #ffffff;
  }

  .iv-search-box input::placeholder { color: #cbd5e1; }

  .iv-filter-select {
    padding: 9px 14px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.8125rem;
    font-family: inherit;
    color: #0f172a;
    background: #f8fafc;
    cursor: pointer;
    transition: all 0.2s;
    min-width: 160px;
  }

  .iv-filter-select:focus {
    outline: none;
    border-color: var(--color-primary, #6366f1);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
    background: #ffffff;
  }

  .iv-stock-toggle {
    display: flex;
    gap: 0;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    overflow: hidden;
  }

  .iv-stock-toggle button {
    padding: 9px 14px;
    font-size: 0.75rem;
    font-weight: 500;
    font-family: inherit;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    background: #f8fafc;
    color: #64748b;
    white-space: nowrap;
  }

  .iv-stock-toggle button:not(:last-child) {
    border-right: 1px solid #e2e8f0;
  }

  .iv-stock-toggle button.active {
    background: var(--color-primary, #6366f1);
    color: #ffffff;
  }

  /* ── Table ── */
  .iv-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    overflow: hidden;
    animation: iv-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.28s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .iv-table { width: 100%; border-collapse: collapse; }

  .iv-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #94a3b8;
    background: #fafbfc;
    border-bottom: 1px solid #f1f5f9;
    white-space: nowrap;
    user-select: none;
  }

  .iv-table th.sortable { cursor: pointer; }
  .iv-table th.sortable:hover { color: #475569; }

  .iv-table th .sort-icon {
    display: inline-flex;
    width: 14px;
    height: 14px;
    vertical-align: middle;
    margin-left: 4px;
    opacity: 0.5;
  }

  .iv-table th .sort-icon.active { opacity: 1; color: var(--color-primary, #6366f1); }

  .iv-table td {
    padding: 12px 16px;
    font-size: 0.8125rem;
    color: #334155;
    border-bottom: 1px solid #f8fafc;
  }

  .iv-table tbody tr { transition: background 0.15s; }
  .iv-table tbody tr:hover { background: #f8fafc; }
  .iv-table tbody tr:last-child td { border-bottom: none; }

  .iv-table .text-right { text-align: right; }
  .iv-table .mono { font-family: 'SF Mono', 'Fira Code', monospace; font-size: 0.75rem; color: #64748b; }

  .iv-cat-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 0.6875rem;
    font-weight: 500;
    background: #f1f5f9;
    color: #475569;
  }

  .iv-stock-low {
    color: #ef4444;
    font-weight: 600;
  }

  .iv-stock-ok {
    color: #0f172a;
    font-weight: 500;
  }

  .iv-stock-warn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .iv-stock-warn svg {
    width: 13px;
    height: 13px;
    color: #f59e0b;
  }

  /* ── Pagination ── */
  .iv-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-top: 1px solid #f1f5f9;
  }

  .iv-pagination-info {
    font-size: 0.75rem;
    color: #94a3b8;
  }

  .iv-pagination-btns {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .iv-pagination-btns button {
    width: 32px;
    height: 32px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: #ffffff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    color: #475569;
  }

  .iv-pagination-btns button:hover:not(:disabled) {
    border-color: var(--color-primary, #6366f1);
    color: var(--color-primary, #6366f1);
  }

  .iv-pagination-btns button:disabled { opacity: 0.35; cursor: default; }
  .iv-pagination-btns button svg { width: 16px; height: 16px; }

  .iv-pagination-btns .page-num {
    min-width: 32px;
    height: 32px;
    border: none;
    border-radius: 8px;
    background: transparent;
    font-size: 0.75rem;
    font-weight: 500;
    font-family: inherit;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
  }

  .iv-pagination-btns .page-num.active {
    background: var(--color-primary, #6366f1);
    color: #ffffff;
  }

  .iv-page-size {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .iv-page-size label { font-size: 0.75rem; color: #94a3b8; }

  .iv-page-size select {
    padding: 4px 8px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.75rem;
    font-family: inherit;
    color: #475569;
    background: #ffffff;
    cursor: pointer;
  }

  /* ── Empty state ── */
  .iv-empty {
    text-align: center;
    padding: 60px 20px;
  }

  .iv-empty-icon {
    width: 52px;
    height: 52px;
    margin: 0 auto 16px;
    border-radius: 14px;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
  }

  .iv-empty-icon svg { width: 24px; height: 24px; }
  .iv-empty h3 { font-size: 0.9375rem; font-weight: 600; color: #334155; margin: 0 0 4px; }
  .iv-empty p { font-size: 0.8125rem; color: #94a3b8; margin: 0; }

  /* ── Loading skeleton ── */
  .iv-skeleton { padding: 32px 40px; max-width: 1100px; margin: 0 auto; }

  .iv-skel-row {
    height: 18px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: iv-shimmer 1.5s ease-in-out infinite;
    border-radius: 6px;
    margin-bottom: 12px;
  }

  .iv-skel-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }

  .iv-skel-card {
    height: 88px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: iv-shimmer 1.5s ease-in-out infinite;
    border-radius: 14px;
  }

  .iv-skel-table {
    height: 320px;
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: iv-shimmer 1.5s ease-in-out infinite;
    border-radius: 14px;
  }

  @keyframes iv-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

  /* ── Header row + Export ── */
  .iv-header-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .iv-export-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 18px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 0.8125rem;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    color: #475569;
    background: #ffffff;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
  }

  .iv-export-btn svg { width: 15px; height: 15px; }

  .iv-export-btn:hover {
    border-color: var(--color-primary, #6366f1);
    color: var(--color-primary, #6366f1);
    background: #f8fafc;
  }

  @media (max-width: 768px) {
    .iv { padding: 20px 16px; }
    .iv-cards { grid-template-columns: repeat(2, 1fr); }
    .iv-skel-cards { grid-template-columns: repeat(2, 1fr); }
    .iv-filters { flex-direction: column; align-items: stretch; }
    .iv-stock-toggle { width: 100%; }
    .iv-stock-toggle button { flex: 1; }
  }
`;

type SortKey = 'name' | 'category' | 'stock' | 'cost' | 'price' | 'valueCost' | 'valueSale';
type SortDir = 'asc' | 'desc';
type StockFilter = 'all' | 'low' | 'zero';

export default function InventoryReportPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const businessName = useSettingsStore((s) => s.settings?.businessName || 'Mi Negocio');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  useEffect(() => {
    reportsApi
      .inventoryValuation()
      .then(setItems)
      .catch(() => toast.error('Error al cargar inventario'))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(items.map((i) => i.category))].sort(),
    [items],
  );

  const filtered = useMemo(() => {
    let result = [...items];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.barcode.toLowerCase().includes(q),
      );
    }

    if (categoryFilter) {
      result = result.filter((i) => i.category === categoryFilter);
    }

    if (stockFilter === 'low') {
      result = result.filter((i) => i.stock > 0 && i.stock <= i.stockMin);
    } else if (stockFilter === 'zero') {
      result = result.filter((i) => i.stock === 0);
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name': cmp = a.name.localeCompare(b.name); break;
        case 'category': cmp = a.category.localeCompare(b.category); break;
        case 'stock': cmp = a.stock - b.stock; break;
        case 'cost': cmp = Number(a.cost) - Number(b.cost); break;
        case 'price': cmp = Number(a.price) - Number(b.price); break;
        case 'valueCost': cmp = Number(a.cost) * a.stock - Number(b.cost) * b.stock; break;
        case 'valueSale': cmp = Number(a.price) * a.stock - Number(b.price) * b.stock; break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [items, search, categoryFilter, stockFilter, sortKey, sortDir]);

  const totalCostValue = filtered.reduce((s, i) => s + Number(i.cost) * i.stock, 0);
  const totalSaleValue = filtered.reduce((s, i) => s + Number(i.price) * i.stock, 0);
  const totalUnits = filtered.reduce((s, i) => s + i.stock, 0);
  const totalMargin = totalSaleValue - totalCostValue;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safeP = Math.min(page, totalPages);
  const paged = filtered.slice((safeP - 1) * pageSize, safeP * pageSize);

  const handleExportPdf = () => {
    if (!filtered.length) return;
    const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    exportPdf({
      title: 'Inventario Valorizado',
      businessName,
      summaryCards: [
        { label: 'Total Unidades', value: totalUnits.toLocaleString() },
        { label: 'Valor al Costo', value: `${currency}${fmt(totalCostValue)}` },
        { label: 'Valor a Venta', value: `${currency}${fmt(totalSaleValue)}` },
        { label: 'Margen Potencial', value: `${currency}${fmt(totalMargin)}` },
      ],
      columns: ['Codigo', 'Producto', 'Categoria', 'Stock', 'Costo', 'Precio', 'Val. Costo', 'Val. Venta'],
      rows: filtered.map((item) => [
        item.barcode,
        item.name,
        item.category,
        String(item.stock),
        `${currency}${Number(item.cost).toFixed(2)}`,
        `${currency}${Number(item.price).toFixed(2)}`,
        `${currency}${(Number(item.cost) * item.stock).toFixed(2)}`,
        `${currency}${(Number(item.price) * item.stock).toFixed(2)}`,
      ]),
      fileName: `inventario_${new Date().toISOString().slice(0, 10)}.pdf`,
    });
  };

  const handleExportExcel = () => {
    if (!filtered.length) return;
    exportExcel({
      title: 'Inventario Valorizado',
      businessName,
      summaryCards: [
        { label: 'Total Unidades', value: String(totalUnits) },
        { label: 'Valor al Costo', value: `${currency}${totalCostValue.toFixed(2)}` },
        { label: 'Valor a Venta', value: `${currency}${totalSaleValue.toFixed(2)}` },
        { label: 'Margen Potencial', value: `${currency}${totalMargin.toFixed(2)}` },
      ],
      columns: ['Codigo', 'Producto', 'Categoria', 'Stock', 'Costo', 'Precio', 'Val. Costo', 'Val. Venta'],
      rows: filtered.map((item) => [
        item.barcode,
        item.name,
        item.category,
        item.stock,
        Number(item.cost),
        Number(item.price),
        Number(item.cost) * item.stock,
        Number(item.price) * item.stock,
      ]),
      fileName: `inventario_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Inventario',
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <span className="sort-icon"><IconChevronsUpDown /></span>;
    return (
      <span className="sort-icon active">
        {sortDir === 'asc' ? <IconChevronUp /> : <IconChevronDown />}
      </span>
    );
  };

  const renderPageNums = () => {
    const pages: number[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= safeP - 1 && i <= safeP + 1)) pages.push(i);
    }
    const elems: JSX.Element[] = [];
    let last = 0;
    pages.forEach((p) => {
      if (p - last > 1) elems.push(<span key={`d${p}`} style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>...</span>);
      elems.push(
        <button key={p} className={`page-num${p === safeP ? ' active' : ''}`} onClick={() => setPage(p)}>
          {p}
        </button>,
      );
      last = p;
    });
    return elems;
  };

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="iv-skeleton">
          <div className="iv-skel-row" style={{ width: '30%', height: 28, marginBottom: 24 }} />
          <div className="iv-skel-cards">
            {[0, 1, 2, 3].map((i) => <div key={i} className="iv-skel-card" />)}
          </div>
          <div className="iv-skel-row" style={{ height: 52, marginBottom: 24 }} />
          <div className="iv-skel-table" />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="iv">
        {/* Header */}
        <div className="iv-header">
          <div className="iv-header-row">
            <div>
              <h1>Inventario Valorizado</h1>
              <div className="iv-header-sub">
                {items.length} producto{items.length !== 1 ? 's' : ''} en inventario
              </div>
            </div>
            {filtered.length > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="iv-export-btn" onClick={handleExportPdf}>
                  <IconDownload /> PDF
                </button>
                <button className="iv-export-btn" onClick={handleExportExcel}>
                  <IconFileExcel /> Excel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="iv-cards">
          <div className="iv-card">
            <div className="iv-card-icon" style={{ background: '#eff6ff', color: '#3b82f6' }}>
              <IconPackage />
            </div>
            <div>
              <div className="iv-card-label">Total Unidades</div>
              <div className="iv-card-value">{totalUnits.toLocaleString()}</div>
            </div>
          </div>
          <div className="iv-card">
            <div className="iv-card-icon" style={{ background: '#faf5ff', color: '#8b5cf6' }}>
              <IconDollar />
            </div>
            <div>
              <div className="iv-card-label">Valor al Costo</div>
              <div className="iv-card-value">{currency}{totalCostValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>
          <div className="iv-card">
            <div className="iv-card-icon" style={{ background: '#f0fdf4', color: '#22c55e' }}>
              <IconTrendingUp />
            </div>
            <div>
              <div className="iv-card-label">Valor a Venta</div>
              <div className="iv-card-value">{currency}{totalSaleValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>
          <div className="iv-card">
            <div className="iv-card-icon" style={{ background: '#fffbeb', color: '#f59e0b' }}>
              <IconLayers />
            </div>
            <div>
              <div className="iv-card-label">Margen Potencial</div>
              <div className="iv-card-value">{currency}{totalMargin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="iv-filters">
          <div className="iv-search-box">
            <IconSearch />
            <input
              type="text"
              placeholder="Buscar por nombre o codigo..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <select
            className="iv-filter-select"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          >
            <option value="">Todas las categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <div className="iv-stock-toggle">
            <button
              className={stockFilter === 'all' ? 'active' : ''}
              onClick={() => { setStockFilter('all'); setPage(1); }}
            >
              Todos
            </button>
            <button
              className={stockFilter === 'low' ? 'active' : ''}
              onClick={() => { setStockFilter('low'); setPage(1); }}
            >
              Stock Bajo
            </button>
            <button
              className={stockFilter === 'zero' ? 'active' : ''}
              onClick={() => { setStockFilter('zero'); setPage(1); }}
            >
              Sin Stock
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="iv-table-wrap">
          {filtered.length === 0 ? (
            <div className="iv-empty">
              <div className="iv-empty-icon"><IconPackage /></div>
              <h3>Sin resultados</h3>
              <p>No se encontraron productos con los filtros seleccionados</p>
            </div>
          ) : (
            <>
              <table className="iv-table">
                <thead>
                  <tr>
                    <th>Codigo</th>
                    <th className="sortable" onClick={() => handleSort('name')}>
                      Producto <SortIcon col="name" />
                    </th>
                    <th className="sortable" onClick={() => handleSort('category')}>
                      Categoria <SortIcon col="category" />
                    </th>
                    <th className="sortable text-right" onClick={() => handleSort('stock')}>
                      Stock <SortIcon col="stock" />
                    </th>
                    <th className="sortable text-right" onClick={() => handleSort('cost')}>
                      Costo <SortIcon col="cost" />
                    </th>
                    <th className="sortable text-right" onClick={() => handleSort('price')}>
                      Precio <SortIcon col="price" />
                    </th>
                    <th className="sortable text-right" onClick={() => handleSort('valueCost')}>
                      Val. Costo <SortIcon col="valueCost" />
                    </th>
                    <th className="sortable text-right" onClick={() => handleSort('valueSale')}>
                      Val. Venta <SortIcon col="valueSale" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((item) => {
                    const isLow = item.stock > 0 && item.stock <= item.stockMin;
                    const isZero = item.stock === 0;
                    return (
                      <tr key={item.id}>
                        <td className="mono">{item.barcode}</td>
                        <td style={{ fontWeight: 500 }}>{item.name}</td>
                        <td><span className="iv-cat-badge">{item.category}</span></td>
                        <td className="text-right">
                          {isLow ? (
                            <span className="iv-stock-warn">
                              <IconAlertTriangle />
                              <span className="iv-stock-low">{item.stock}</span>
                            </span>
                          ) : isZero ? (
                            <span className="iv-stock-low">0</span>
                          ) : (
                            <span className="iv-stock-ok">{item.stock}</span>
                          )}
                        </td>
                        <td className="text-right">{currency}{Number(item.cost).toFixed(2)}</td>
                        <td className="text-right">{currency}{Number(item.price).toFixed(2)}</td>
                        <td className="text-right">{currency}{(Number(item.cost) * item.stock).toFixed(2)}</td>
                        <td className="text-right" style={{ fontWeight: 600 }}>
                          {currency}{(Number(item.price) * item.stock).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="iv-pagination">
                <div className="iv-pagination-info">
                  {(safeP - 1) * pageSize + 1}-{Math.min(safeP * pageSize, filtered.length)} de {filtered.length}
                </div>
                <div className="iv-pagination-btns">
                  <button disabled={safeP <= 1} onClick={() => setPage(safeP - 1)}>
                    <IconChevronLeft />
                  </button>
                  {renderPageNums()}
                  <button disabled={safeP >= totalPages} onClick={() => setPage(safeP + 1)}>
                    <IconChevronRight />
                  </button>
                </div>
                <div className="iv-page-size">
                  <label>Mostrar</label>
                  <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
                    {[10, 15, 25, 50].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
