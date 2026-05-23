import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { useSettingsStore } from '../stores/settings.store';
import { cashRegisterApi } from '../api/cash-register';

interface NavItem {
  label: string;
  to: string;
  adminOnly?: boolean;
  moduleKey?: string;
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'General',
    items: [
      { label: 'Punto de Venta', to: '/pos', moduleKey: 'modulePos' },
      { label: 'Dashboard', to: '/dashboard', adminOnly: true, moduleKey: 'moduleDashboard' },
    ],
  },
  {
    title: 'Catalogo',
    items: [
      { label: 'Productos', to: '/products', adminOnly: true },
      { label: 'Proveedores', to: '/suppliers', adminOnly: true, moduleKey: 'moduleSuppliers' },
    ],
  },
  {
    title: 'Inventario',
    items: [
      { label: 'Entradas de mercancia', to: '/inventory/entries', adminOnly: true, moduleKey: 'moduleStockEntries' },
      { label: 'Ajustes', to: '/inventory/adjustments', adminOnly: true, moduleKey: 'moduleAdjustments' },
    ],
  },
  {
    title: 'Reportes',
    items: [
      { label: 'Ventas', to: '/reports/sales', adminOnly: true, moduleKey: 'moduleReportSales' },
      { label: 'Inventario valorizado', to: '/reports/inventory', adminOnly: true, moduleKey: 'moduleReportInventory' },
    ],
  },
  {
    title: 'Sistema',
    items: [
      { label: 'Configuracion', to: '/settings', adminOnly: true },
    ],
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const settings = useSettingsStore((s) => s.settings);
  const businessName = settings?.businessName || 'POS System';
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';
  const [openCashInfo, setOpenCashInfo] = useState<{ username: string; openedAt: string } | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    const check = () => {
      cashRegisterApi.anyOpen().then((session) => {
        if (session) {
          setOpenCashInfo({ username: session.user.username, openedAt: session.openedAt });
        } else {
          setOpenCashInfo(null);
        }
      }).catch(() => {});
    };
    check();
    const interval = setInterval(check, 15_000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isModuleEnabled = (moduleKey?: string) => {
    if (!moduleKey) return true;
    return settings ? (settings as any)[moduleKey] !== false : true;
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Open cash register banner */}
      {isAdmin && openCashInfo && (
        <div className="bg-yellow-500 text-yellow-900 text-sm px-4 py-2 flex items-center justify-between">
          <span>
            Caja abierta por <strong>{openCashInfo.username}</strong> desde las{' '}
            {new Date(openCashInfo.openedAt).toLocaleTimeString('es-DO', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-56 bg-gray-900 text-white flex flex-col shrink-0">
          {/* Brand */}
          <div className="px-4 py-4 border-b border-gray-700">
            <div className="font-bold text-lg truncate">{businessName}</div>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-2">
            {NAV_SECTIONS.map((section) => {
              const visibleItems = section.items.filter(
                (item) =>
                  (!item.adminOnly || isAdmin) && isModuleEnabled(item.moduleKey),
              );
              if (visibleItems.length === 0) return null;
              return (
                <div key={section.title} className="mb-2">
                  <div className="px-4 py-1 text-xs uppercase text-gray-500 tracking-wider">
                    {section.title}
                  </div>
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `block px-4 py-2 text-sm transition-colors ${
                          isActive
                            ? 'bg-primary text-white'
                            : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              );
            })}
          </nav>

          {/* User / Logout */}
          <div className="border-t border-gray-700 px-4 py-3">
            <div className="text-sm truncate">{user?.username}</div>
            <div className="text-xs text-gray-500 mb-2">{user?.role}</div>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              Cerrar sesion
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto bg-gray-50">{children}</main>
      </div>
    </div>
  );
}
