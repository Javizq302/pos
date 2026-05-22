import { useEffect, useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { settingsApi, Settings, UpdateSettingsData } from '../api/settings';
import { useSettingsStore } from '../stores/settings.store';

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

  if (loading) return <p className="p-6 text-gray-500">Cargando...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">Configuracion del Negocio</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Business info */}
        <div className="border rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-lg">Datos del negocio</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Direccion</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Telefono</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">RNC (opcional)</label>
            <input
              name="rnc"
              value={form.rnc}
              onChange={handleChange}
              className="w-64 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Receipt */}
        <div className="border rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-lg">Comprobante</h2>
          <div>
            <label className="block text-sm font-medium mb-1">
              Mensaje al pie del comprobante
            </label>
            <input
              name="receiptFooter"
              value={form.receiptFooter}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold text-lg mb-2">Vista previa</h2>
          <div className="bg-gray-100 p-4 rounded text-center font-mono text-sm">
            <div className="font-bold text-lg">{businessName}</div>
            {form.address && <div>{form.address}</div>}
            {form.phone && <div>{form.phone}</div>}
            {form.rnc && <div>RNC: {form.rnc}</div>}
            <div className="border-t border-dashed my-2"></div>
            <div>Producto ejemplo x1 ... {currency}100.00</div>
            <div className="border-t border-dashed my-2"></div>
            <div className="font-bold">TOTAL: {currency}100.00</div>
            <div className="border-t border-dashed my-2"></div>
            <div className="italic">{form.receiptFooter}</div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-primary text-white px-6 py-2 rounded hover:bg-primary-hover disabled:opacity-50 transition-colors"
        >
          {saving ? 'Guardando...' : 'Guardar Configuracion'}
        </button>
      </form>
    </div>
  );
}
