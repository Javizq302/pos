import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { reportsApi, SaleReport } from '../../api/reports';
import { useSettingsStore } from '../../stores/settings.store';
import { exportPdf } from '../../utils/pdfExport';
import { exportExcel } from '../../utils/excelExport';

/* ─── Inline SVG Icons ─── */
const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconReceipt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 3 2V2l-3 2-3-2-3 2-3-2-3 2-3-2z" />
    <line x1="8" y1="8" x2="16" y2="8" /><line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="16" x2="12" y2="16" />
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
const IconTag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);
const IconUser = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const IconCreditCard = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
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

/* ─── Styles ─── */
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

  .sr {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 32px 40px;
    max-width: 1060px;
    margin: 0 auto;
    animation: sr-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    opacity: 0;
  }

  @keyframes sr-enter { to { opacity: 1; } }

  /* ── Header ── */
  .sr-header {
    margin-bottom: 28px;
  }

  .sr-header h1 {
    font-size: 1.625rem;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.025em;
    margin: 0;
  }

  .sr-header-sub {
    font-size: 0.8125rem;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 2px;
  }

  /* ── Filters Bar ── */
  .sr-filters {
    display: flex;
    align-items: flex-end;
    gap: 14px;
    flex-wrap: wrap;
    margin-bottom: 28px;
    padding: 20px 24px;
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 14px;
    animation: sr-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.05s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  @keyframes sr-up {
    to { opacity: 1; transform: translateY(0); }
  }

  .sr-filter-group {
    display: flex;
    flex-direction: column;
  }

  .sr-filter-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 6px;
  }

  .sr-filter-input {
    padding: 9px 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-family: 'Inter', sans-serif;
    color: #1e293b;
    outline: none;
    transition: all 0.2s ease;
  }

  .sr-filter-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.08);
  }

  select.sr-filter-input {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 36px;
  }

  .sr-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 22px;
    border: none;
    border-radius: 8px;
    font-size: 0.8125rem;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    color: white;
    cursor: pointer;
    background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%);
    box-shadow: 0 2px 10px rgba(30, 64, 175, 0.2);
    transition: all 0.25s ease;
  }

  .sr-filter-btn svg { width: 14px; height: 14px; }

  .sr-filter-btn:hover {
    box-shadow: 0 4px 16px rgba(30, 64, 175, 0.3);
    transform: translateY(-1px);
  }

  .sr-filter-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  /* ── Summary Cards ── */
  .sr-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
    animation: sr-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sr-card {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
  }

  .sr-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .sr-card-icon svg { width: 18px; height: 18px; }

  .sr-card-icon.blue { background: #eff6ff; color: var(--color-primary); }
  .sr-card-icon.emerald { background: #ecfdf5; color: #059669; }
  .sr-card-icon.amber { background: #fffbeb; color: #d97706; }
  .sr-card-icon.violet { background: #f5f3ff; color: #7c3aed; }

  .sr-card-body {
    flex: 1;
    min-width: 0;
  }

  .sr-card-label {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 4px;
  }

  .sr-card-value {
    font-size: 1.375rem;
    font-weight: 800;
    color: #0f172a;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .sr-card-value.emerald { color: #059669; }

  /* ── Payment Breakdown ── */
  .sr-payment-section {
    margin-bottom: 24px;
    animation: sr-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sr-payment-title {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #64748b;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .sr-payment-title svg { width: 15px; height: 15px; color: #94a3b8; }

  .sr-payment-chips {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .sr-payment-chip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 10px;
  }

  .sr-payment-chip-label {
    font-size: 0.75rem;
    font-weight: 500;
    color: #94a3b8;
  }

  .sr-payment-chip-value {
    font-size: 0.875rem;
    font-weight: 700;
    color: #1e293b;
    font-variant-numeric: tabular-nums;
  }

  /* ── Table ── */
  .sr-table-wrap {
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    overflow: hidden;
    animation: sr-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
    opacity: 0;
    transform: translateY(12px);
  }

  .sr-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8125rem;
  }

  .sr-table thead { background: #fafbfc; }

  .sr-table th {
    padding: 11px 16px;
    text-align: left;
    font-size: 0.6875rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #f1f5f9;
    user-select: none;
  }

  .sr-table th.center { text-align: center; }
  .sr-table th.right { text-align: right; }

  .sr-table th.sortable {
    cursor: pointer;
    transition: color 0.2s ease;
  }

  .sr-table th.sortable:hover { color: var(--color-primary); }

  .sr-table th.sortable .sr-sort-icon {
    display: inline-flex;
    vertical-align: middle;
    margin-left: 4px;
  }

  .sr-table th.sortable .sr-sort-icon svg { width: 12px; height: 12px; }

  .sr-table th.sortable.active { color: var(--color-primary); }

  .sr-table td {
    padding: 13px 16px;
    color: #475569;
    border-bottom: 1px solid #f8fafc;
    vertical-align: middle;
  }

  .sr-table td.center { text-align: center; }
  .sr-table td.right { text-align: right; }

  .sr-table tbody tr:last-child td { border-bottom: none; }
  .sr-table tbody tr { transition: background 0.15s ease; }
  .sr-table tbody tr:hover { background: #f8fafc; }

  .sr-id {
    font-weight: 600;
    color: #94a3b8;
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .sr-date {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
    color: #1e293b;
    font-size: 0.8125rem;
  }

  .sr-date svg { width: 13px; height: 13px; color: #94a3b8; }

  .sr-user {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: #94a3b8;
    font-size: 0.75rem;
  }

  .sr-user svg { width: 12px; height: 12px; }

  .sr-badge {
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

  .sr-amount {
    font-variant-numeric: tabular-nums;
    color: #64748b;
  }

  .sr-discount {
    font-variant-numeric: tabular-nums;
    color: #dc2626;
    font-size: 0.75rem;
  }

  .sr-discount.empty { color: #e2e8f0; }

  .sr-total {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    color: #1e293b;
  }

  /* ── Pagination ── */
  .sr-pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #f1f5f9;
    background: #fafbfc;
  }

  .sr-pager-left {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.75rem;
    color: #94a3b8;
  }

  .sr-pager-select {
    padding: 4px 8px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    font-size: 0.75rem;
    font-family: 'Inter', sans-serif;
    color: #475569;
    outline: none;
    background: #fff;
  }

  .sr-pager-right {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .sr-pager-info {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 500;
    margin-right: 4px;
  }

  .sr-pager-btn {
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

  .sr-pager-btn svg { width: 16px; height: 16px; }

  .sr-pager-btn:hover:not(:disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #eff6ff;
  }

  .sr-pager-btn:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ── Empty / Initial ── */
  .sr-empty {
    padding: 60px 32px;
    text-align: center;
  }

  .sr-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #f1f5f9;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
  }

  .sr-empty-icon svg { width: 26px; height: 26px; color: #cbd5e1; }

  .sr-empty-text {
    font-size: 0.875rem;
    color: #94a3b8;
    font-weight: 500;
  }

  .sr-empty-hint {
    font-size: 0.75rem;
    color: #cbd5e1;
    margin-top: 4px;
  }

  /* ── Export button ── */
  .sr-header-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .sr-export-btn {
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

  .sr-export-btn svg { width: 15px; height: 15px; }

  .sr-export-btn:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #f8fafc;
  }

  @media (max-width: 768px) {
    .sr { padding: 20px 16px; }
    .sr-cards { grid-template-columns: repeat(2, 1fr); }
    .sr-filters { flex-direction: column; align-items: stretch; }
  }
`;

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
  const [filterMethod, setFilterMethod] = useState('');
  const currency = useSettingsStore((s) => s.settings?.currencySymbol || '$');
  const businessName = useSettingsStore((s) => s.settings?.businessName || 'Mi Negocio');

  const handleExportPdf = () => {
    if (!filteredSales.length) return;
    exportPdf({
      title: 'Reporte de Ventas',
      businessName,
      subtitle: `Periodo: ${from} al ${to}`,
      summaryCards: [
        { label: 'Ventas', value: String(filteredSales.length) },
        { label: 'Total Vendido', value: `${currency}${totalSales.toFixed(2)}` },
        { label: 'Descuentos', value: `${currency}${totalDiscount.toFixed(2)}` },
        { label: 'Ganancia', value: `${currency}${profit.toFixed(2)}` },
      ],
      columns: ['#', 'Fecha', 'Cajero', 'Items', 'Subtotal', 'Descuento', 'Total'],
      rows: sortedSales.map((s) => [
        `#${s.id}`,
        new Date(s.date).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }),
        s.user.username,
        String(s.items.length),
        `${currency}${Number(s.subtotal).toFixed(2)}`,
        Number(s.discount) > 0 ? `-${currency}${Number(s.discount).toFixed(2)}` : '--',
        `${currency}${Number(s.total).toFixed(2)}`,
      ]),
      fileName: `ventas_${from}_${to}.pdf`,
    });
  };

  const handleExportExcel = () => {
    if (!filteredSales.length) return;
    exportExcel({
      title: 'Reporte de Ventas',
      businessName,
      subtitle: `Periodo: ${from} al ${to}`,
      summaryCards: [
        { label: 'Ventas', value: String(filteredSales.length) },
        { label: 'Total Vendido', value: `${currency}${totalSales.toFixed(2)}` },
        { label: 'Descuentos', value: `${currency}${totalDiscount.toFixed(2)}` },
        { label: 'Ganancia', value: `${currency}${profit.toFixed(2)}` },
      ],
      columns: ['#', 'Fecha', 'Cajero', 'Items', 'Subtotal', 'Descuento', 'Total'],
      rows: sortedSales.map((s) => [
        s.id,
        new Date(s.date).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }),
        s.user.username,
        s.items.length,
        Number(s.subtotal),
        Number(s.discount),
        Number(s.total),
      ]),
      fileName: `ventas_${from}_${to}.xlsx`,
      sheetName: 'Ventas',
    });
  };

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

  const availableMethods = useMemo(() => {
    const methods = new Set<string>();
    sales.forEach((s) => s.payments.forEach((p) => methods.add(p.method)));
    return [...methods].sort();
  }, [sales]);

  const filteredSales = useMemo(() => {
    if (!filterMethod) return sales;
    return sales.filter((s) => s.payments.some((p) => p.method === filterMethod));
  }, [sales, filterMethod]);

  const sortedSales = useMemo(() => {
    return [...filteredSales].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'id': cmp = a.id - b.id; break;
        case 'date': cmp = new Date(a.date).getTime() - new Date(b.date).getTime(); break;
        case 'total': cmp = Number(a.total) - Number(b.total); break;
        case 'discount': cmp = Number(a.discount) - Number(b.discount); break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredSales, sortField, sortDir]);

  const totalSales = filteredSales.reduce((sum, s) => sum + Number(s.total), 0);
  const totalDiscount = filteredSales.reduce((sum, s) => sum + Number(s.discount), 0);
  const totalCost = filteredSales.reduce(
    (sum, s) => sum + s.items.reduce((iSum, item) => iSum + Number(item.product.cost) * item.quantity, 0), 0,
  );
  const profit = totalSales - totalCost;

  const paymentTotals = filteredSales.reduce((acc, s) => {
    s.payments.forEach((p) => { acc[p.method] = (acc[p.method] || 0) + Number(p.amount); });
    return acc;
  }, {} as Record<string, number>);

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
    if (sortField !== field) return <span className="sr-sort-icon"><IconChevronsUpDown /></span>;
    return <span className="sr-sort-icon">{sortDir === 'asc' ? <IconChevronUp /> : <IconChevronDown />}</span>;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="sr">
        {/* ── Header ── */}
        <div className="sr-header">
          <div className="sr-header-row">
            <div>
              <h1>Reporte de Ventas</h1>
              <div className="sr-header-sub">Consulta ventas por periodo, metodo de pago y mas</div>
            </div>
            {fetched && filteredSales.length > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="sr-export-btn" onClick={handleExportPdf}>
                  <IconDownload /> PDF
                </button>
                <button className="sr-export-btn" onClick={handleExportExcel}>
                  <IconFileExcel /> Excel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Filters ── */}
        <div className="sr-filters">
          <div className="sr-filter-group">
            <label className="sr-filter-label">Desde</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="sr-filter-input"
            />
          </div>
          <div className="sr-filter-group">
            <label className="sr-filter-label">Hasta</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="sr-filter-input"
            />
          </div>
          {fetched && availableMethods.length > 0 && (
            <div className="sr-filter-group">
              <label className="sr-filter-label">Metodo de pago</label>
              <select
                value={filterMethod}
                onChange={(e) => { setFilterMethod(e.target.value); setPage(1); }}
                className="sr-filter-input"
              >
                <option value="">Todos</option>
                {availableMethods.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}
          <button onClick={fetchReport} disabled={loading} className="sr-filter-btn">
            <IconSearch />
            {loading ? 'Cargando...' : 'Generar'}
          </button>
        </div>

        {!fetched ? (
          <div className="sr-empty">
            <div className="sr-empty-icon"><IconReceipt /></div>
            <div className="sr-empty-text">Selecciona un rango de fechas para generar el reporte</div>
            <div className="sr-empty-hint">Los datos se calculan en tiempo real</div>
          </div>
        ) : (
          <>
            {/* ── Summary Cards ── */}
            <div className="sr-cards">
              <div className="sr-card">
                <div className="sr-card-icon blue"><IconReceipt /></div>
                <div className="sr-card-body">
                  <div className="sr-card-label">Ventas</div>
                  <div className="sr-card-value">{filteredSales.length}</div>
                </div>
              </div>
              <div className="sr-card">
                <div className="sr-card-icon violet"><IconDollar /></div>
                <div className="sr-card-body">
                  <div className="sr-card-label">Total vendido</div>
                  <div className="sr-card-value">{currency}{totalSales.toFixed(2)}</div>
                </div>
              </div>
              <div className="sr-card">
                <div className="sr-card-icon amber"><IconTag /></div>
                <div className="sr-card-body">
                  <div className="sr-card-label">Descuentos</div>
                  <div className="sr-card-value">{currency}{totalDiscount.toFixed(2)}</div>
                </div>
              </div>
              <div className="sr-card">
                <div className="sr-card-icon emerald"><IconTrendingUp /></div>
                <div className="sr-card-body">
                  <div className="sr-card-label">Ganancia</div>
                  <div className="sr-card-value emerald">{currency}{profit.toFixed(2)}</div>
                </div>
              </div>
            </div>

            {/* ── Payment Breakdown ── */}
            {Object.keys(paymentTotals).length > 0 && (
              <div className="sr-payment-section">
                <div className="sr-payment-title">
                  <IconCreditCard />
                  Desglose por metodo de pago
                </div>
                <div className="sr-payment-chips">
                  {Object.entries(paymentTotals).map(([method, amount]) => (
                    <div key={method} className="sr-payment-chip">
                      <span className="sr-payment-chip-label">{method}</span>
                      <span className="sr-payment-chip-value">{currency}{amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Table ── */}
            {sortedSales.length === 0 ? (
              <div className="sr-empty">
                <div className="sr-empty-icon"><IconReceipt /></div>
                <div className="sr-empty-text">No hay ventas en este periodo</div>
              </div>
            ) : (
              <div className="sr-table-wrap">
                <table className="sr-table">
                  <thead>
                    <tr>
                      <th className={`sortable ${sortField === 'id' ? 'active' : ''}`} onClick={() => handleSort('id')}>
                        # <SortIcon field="id" />
                      </th>
                      <th className={`sortable ${sortField === 'date' ? 'active' : ''}`} onClick={() => handleSort('date')}>
                        Fecha <SortIcon field="date" />
                      </th>
                      <th>Cajero</th>
                      <th className="center">Items</th>
                      <th className="right">Subtotal</th>
                      <th className={`right sortable ${sortField === 'discount' ? 'active' : ''}`} onClick={() => handleSort('discount')}>
                        Desc. <SortIcon field="discount" />
                      </th>
                      <th className={`right sortable ${sortField === 'total' ? 'active' : ''}`} onClick={() => handleSort('total')}>
                        Total <SortIcon field="total" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSales.map((sale) => (
                      <tr key={sale.id}>
                        <td><span className="sr-id">#{sale.id}</span></td>
                        <td>
                          <span className="sr-date">
                            <IconCalendar />
                            {new Date(sale.date).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        </td>
                        <td>
                          <span className="sr-user"><IconUser />{sale.user.username}</span>
                        </td>
                        <td className="center"><span className="sr-badge">{sale.items.length}</span></td>
                        <td className="right"><span className="sr-amount">{currency}{Number(sale.subtotal).toFixed(2)}</span></td>
                        <td className="right">
                          {Number(sale.discount) > 0 ? (
                            <span className="sr-discount">-{currency}{Number(sale.discount).toFixed(2)}</span>
                          ) : (
                            <span className="sr-discount empty">--</span>
                          )}
                        </td>
                        <td className="right"><span className="sr-total">{currency}{Number(sale.total).toFixed(2)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="sr-pager">
                  <div className="sr-pager-left">
                    <span>Mostrar</span>
                    <select
                      value={pageSize}
                      onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                      className="sr-pager-select"
                    >
                      {PAGE_SIZES.map((size) => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                    <span>por pagina</span>
                  </div>
                  <div className="sr-pager-right">
                    <span className="sr-pager-info">
                      {(page - 1) * pageSize + 1}--{Math.min(page * pageSize, sortedSales.length)} de {sortedSales.length}
                    </span>
                    <button
                      className="sr-pager-btn"
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      <IconChevronLeft />
                    </button>
                    <button
                      className="sr-pager-btn"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      <IconChevronRight />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
