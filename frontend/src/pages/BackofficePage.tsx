import { useState, useEffect, FormEvent } from 'react';
import { toast } from 'sonner';
import api from '../api/client';

// --- Types ---

interface BackofficeSettings {
  businessName: string;
  primaryColor: string;
  currencySymbol: string;
  modulePos: boolean;
  moduleDashboard: boolean;
  moduleSuppliers: boolean;
  moduleStockEntries: boolean;
  moduleAdjustments: boolean;
  moduleReportSales: boolean;
  moduleReportInventory: boolean;
  moduleDirectStockEdit: boolean;
  moduleDiscounts: boolean;
}

interface BackofficeUser {
  id: number;
  username: string;
  role: 'ADMIN' | 'CAJERO';
  active: boolean;
  createdAt: string;
}

const MODULE_KEYS = [
  'modulePos',
  'moduleDashboard',
  'moduleSuppliers',
  'moduleStockEntries',
  'moduleAdjustments',
  'moduleReportSales',
  'moduleReportInventory',
  'moduleDirectStockEdit',
  'moduleDiscounts',
] as const;

const MODULE_LABELS: Record<(typeof MODULE_KEYS)[number], string> = {
  modulePos: 'Punto de Venta (POS)',
  moduleDashboard: 'Dashboard',
  moduleSuppliers: 'Proveedores',
  moduleStockEntries: 'Entradas de mercancia',
  moduleAdjustments: 'Ajustes de inventario',
  moduleReportSales: 'Reporte de ventas',
  moduleReportInventory: 'Inventario valorizado',
  moduleDirectStockEdit: 'Edicion directa de stock en productos',
  moduleDiscounts: 'Descuentos en ventas',
};

// --- Tab type ---
type Tab = 'settings' | 'users';

export default function BackofficePage() {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<BackofficeSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Users state
  const [users, setUsers] = useState<BackofficeUser[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<BackofficeUser | null>(null);
  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'CAJERO' as string });

  const headers = { 'x-backoffice-token': token || '' };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/backoffice/login', { password });
      setToken(data.backoffice_token);
      const res = await api.get('/backoffice/settings', {
        headers: { 'x-backoffice-token': data.backoffice_token },
      });
      setSettings(res.data);
    } catch {
      toast.error('Contraseña incorrecta');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users when tab changes
  useEffect(() => {
    if (token && activeTab === 'users') {
      fetchUsers();
    }
  }, [token, activeTab]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/backoffice/users', { headers });
      setUsers(data);
    } catch {
      toast.error('Error al cargar usuarios');
    }
  };

  // --- Settings handlers ---

  const handleToggle = (key: (typeof MODULE_KEYS)[number]) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleBrandingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!settings) return;
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSaveSettings = async () => {
    if (!token || !settings) return;
    setSaving(true);
    try {
      await api.put('/backoffice/settings', settings, { headers });
      toast.success('Configuracion actualizada');
    } catch {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  // --- User handlers ---

  const openNewUser = () => {
    setEditingUser(null);
    setUserForm({ username: '', password: '', role: 'CAJERO' });
    setShowUserForm(true);
  };

  const openEditUser = (user: BackofficeUser) => {
    setEditingUser(user);
    setUserForm({ username: user.username, password: '', role: user.role });
    setShowUserForm(true);
  };

  const handleUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const payload: any = { username: userForm.username, role: userForm.role };
        if (userForm.password) payload.password = userForm.password;
        await api.put(`/backoffice/users/${editingUser.id}`, payload, { headers });
        toast.success('Usuario actualizado');
      } else {
        await api.post('/backoffice/users', userForm, { headers });
        toast.success('Usuario creado');
      }
      setShowUserForm(false);
      fetchUsers();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al guardar usuario');
    }
  };

  const toggleUserActive = async (user: BackofficeUser) => {
    try {
      await api.put(`/backoffice/users/${user.id}`, { active: !user.active }, { headers });
      toast.success(user.active ? 'Usuario desactivado' : 'Usuario activado');
      fetchUsers();
    } catch {
      toast.error('Error al actualizar usuario');
    }
  };

  // --- Login screen ---

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <form
          onSubmit={handleLogin}
          className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-sm"
        >
          <h1 className="text-xl font-bold text-center mb-2 text-white">
            Backoffice
          </h1>
          <p className="text-sm text-gray-400 text-center mb-6">
            Acceso restringido
          </p>
          <div className="mb-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Verificando...' : 'Entrar'}
          </button>
        </form>
      </div>
    );
  }

  // --- Main backoffice ---

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-2">Backoffice</h1>
        <p className="text-gray-400 mb-6">Configuracion de la instalacion</p>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Configuracion
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Usuarios
          </button>
        </div>

        {/* Settings tab */}
        {activeTab === 'settings' && (
          <>
            {/* Branding */}
            <div className="bg-gray-800 rounded-lg p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4">Branding</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Nombre del negocio
                  </label>
                  <input
                    name="businessName"
                    value={settings?.businessName || ''}
                    onChange={handleBrandingChange}
                    className="w-full border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Color principal
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      name="primaryColor"
                      type="color"
                      value={settings?.primaryColor || '#1E40AF'}
                      onChange={handleBrandingChange}
                      className="w-12 h-10 border border-gray-600 rounded cursor-pointer bg-transparent"
                    />
                    <input
                      name="primaryColor"
                      value={settings?.primaryColor || ''}
                      onChange={handleBrandingChange}
                      placeholder="#1E40AF"
                      className="flex-1 border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Simbolo de moneda
                  </label>
                  <input
                    name="currencySymbol"
                    value={settings?.currencySymbol || ''}
                    onChange={handleBrandingChange}
                    className="w-32 border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Modules */}
            <div className="bg-gray-800 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold mb-2">Modulos</h2>

              <div className="mb-4 pb-4 border-b border-gray-700">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-medium">Productos (Catalogo)</span>
                    <p className="text-xs text-gray-500">Modulo base, siempre activo</p>
                  </div>
                  <span className="text-green-400 text-sm font-medium">Activo</span>
                </div>
              </div>

              {MODULE_KEYS.map((key) => (
                <div key={key} className="flex items-center justify-between py-2">
                  <span className="font-medium">{MODULE_LABELS[key]}</span>
                  <button
                    onClick={() => handleToggle(key)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      settings?.[key] ? 'bg-green-500' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                        settings?.[key] ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </>
        )}

        {/* Users tab */}
        {activeTab === 'users' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Usuarios</h2>
              <button
                onClick={openNewUser}
                className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
              >
                + Nuevo usuario
              </button>
            </div>

            {/* User form */}
            {showUserForm && (
              <form
                onSubmit={handleUserSubmit}
                className="bg-gray-800 rounded-lg p-6 mb-6 space-y-4"
              >
                <h3 className="font-semibold">
                  {editingUser ? 'Editar usuario' : 'Nuevo usuario'}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Usuario</label>
                    <input
                      value={userForm.username}
                      onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                      className="w-full border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      minLength={3}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      {editingUser ? 'Nueva contraseña (dejar vacio para no cambiar)' : 'Contraseña'}
                    </label>
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      className="w-full border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required={!editingUser}
                      minLength={4}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Rol</label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="border border-gray-600 bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="CAJERO">Cajero</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                  >
                    {editingUser ? 'Actualizar' : 'Crear'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUserForm(false)}
                    className="border border-gray-600 px-4 py-2 rounded text-sm hover:bg-gray-700 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {/* Users list */}
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700 text-left text-sm text-gray-400">
                    <th className="p-3">Usuario</th>
                    <th className="p-3">Rol</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-700">
                      <td className="p-3 font-medium">{user.username}</td>
                      <td className="p-3">
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            user.role === 'ADMIN'
                              ? 'bg-blue-600/20 text-blue-400'
                              : 'bg-gray-600/30 text-gray-300'
                          }`}
                        >
                          {user.role === 'ADMIN' ? 'Administrador' : 'Cajero'}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => toggleUserActive(user)}
                          className={`relative w-10 h-5 rounded-full transition-colors ${
                            user.active ? 'bg-green-500' : 'bg-gray-600'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                              user.active ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => openEditUser(user)}
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
