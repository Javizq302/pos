import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/auth.store';
import { useSettingsStore } from './stores/settings.store';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import PosPage from './pages/PosPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/products/ProductsPage';
import ProductFormPage from './pages/products/ProductFormPage';
import SuppliersPage from './pages/inventory/SuppliersPage';
import StockEntriesPage from './pages/inventory/StockEntriesPage';
import StockEntryFormPage from './pages/inventory/StockEntryFormPage';
import AdjustmentsPage from './pages/inventory/AdjustmentsPage';
import SettingsPage from './pages/SettingsPage';
import SalesReportPage from './pages/reports/SalesReportPage';
import InventoryReportPage from './pages/reports/InventoryReportPage';
import BackofficePage from './pages/BackofficePage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function ModuleGuard({
  moduleKey,
  children,
  skipForRoles,
}: {
  moduleKey: string;
  children: React.ReactNode;
  skipForRoles?: string[];
}) {
  const settings = useSettingsStore((s) => s.settings);
  const loaded = useSettingsStore((s) => s.loaded);
  const user = useAuthStore((s) => s.user);
  if (!loaded) return null;
  if (skipForRoles && user && skipForRoles.includes(user.role)) {
    return <>{children}</>;
  }
  if (settings && (settings as any)[moduleKey] === false) {
    return <DefaultRedirect />;
  }
  return <>{children}</>;
}

function DefaultRedirect() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  if (!token) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'ADMIN' ? '/dashboard' : '/pos'} replace />;
}

function WithLayout({ children, moduleKey }: { children: React.ReactNode; moduleKey?: string }) {
  const content = moduleKey ? (
    <ModuleGuard moduleKey={moduleKey}>{children}</ModuleGuard>
  ) : (
    children
  );
  return (
    <PrivateRoute>
      <Layout>{content}</Layout>
    </PrivateRoute>
  );
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);

  useEffect(() => {
    if (token) {
      fetchSettings();
    }
  }, [token, fetchSettings]);

  return (
    <Routes>
      {/* Full-screen (no sidebar) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/backoffice" element={<BackofficePage />} />
      <Route
        path="/pos"
        element={
          <PrivateRoute>
            <ModuleGuard moduleKey="modulePos" skipForRoles={['CAJERO']}>
              <PosPage />
            </ModuleGuard>
          </PrivateRoute>
        }
      />

      {/* With sidebar layout */}
      <Route path="/dashboard" element={<WithLayout moduleKey="moduleDashboard"><DashboardPage /></WithLayout>} />
      <Route path="/products" element={<WithLayout><ProductsPage /></WithLayout>} />
      <Route path="/products/new" element={<WithLayout><ProductFormPage /></WithLayout>} />
      <Route path="/products/:id/edit" element={<WithLayout><ProductFormPage /></WithLayout>} />
      <Route path="/suppliers" element={<WithLayout moduleKey="moduleSuppliers"><SuppliersPage /></WithLayout>} />
      <Route path="/inventory/entries" element={<WithLayout moduleKey="moduleStockEntries"><StockEntriesPage /></WithLayout>} />
      <Route path="/inventory/entries/new" element={<WithLayout moduleKey="moduleStockEntries"><StockEntryFormPage /></WithLayout>} />
      <Route path="/inventory/adjustments" element={<WithLayout moduleKey="moduleAdjustments"><AdjustmentsPage /></WithLayout>} />
      <Route path="/reports/sales" element={<WithLayout moduleKey="moduleReportSales"><SalesReportPage /></WithLayout>} />
      <Route path="/reports/inventory" element={<WithLayout moduleKey="moduleReportInventory"><InventoryReportPage /></WithLayout>} />
      <Route path="/settings" element={<WithLayout><SettingsPage /></WithLayout>} />

      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );
}
