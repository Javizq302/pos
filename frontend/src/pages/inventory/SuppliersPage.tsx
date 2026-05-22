import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { suppliersApi, Supplier, SupplierFormData } from '../../api/suppliers';
import ConfirmModal from '../../components/ConfirmModal';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<SupplierFormData>({ name: '', phone: '', notes: '' });
  const [deleting, setDeleting] = useState<{ id: number; name: string } | null>(null);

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

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Proveedores</h1>
        <button
          onClick={openNew}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
        >
          + Nuevo Proveedor
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Telefono</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notas</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
            >
              {editing ? 'Actualizar' : 'Crear'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border px-4 py-2 rounded hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : suppliers.length === 0 ? (
        <p className="text-gray-500">No hay proveedores registrados</p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-primary-light text-left">
              <th className="p-3">Nombre</th>
              <th className="p-3">Telefono</th>
              <th className="p-3">Notas</th>
              <th className="p-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.phone || '-'}</td>
                <td className="p-3 text-sm text-gray-600">{s.notes || '-'}</td>
                <td className="p-3 text-center space-x-2">
                  <button
                    onClick={() => openEdit(s)}
                    className="text-primary hover:underline text-sm"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setDeleting({ id: s.id, name: s.name })}
                    className="text-red-600 hover:underline text-sm"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {deleting && (
        <ConfirmModal
          title="Eliminar proveedor"
          message={`¿Estas seguro de eliminar "${deleting.name}"? Esta accion no se puede deshacer.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
