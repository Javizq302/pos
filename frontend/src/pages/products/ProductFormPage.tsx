import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { productsApi, Product, ProductFormData } from '../../api/products';
import { useSettingsStore } from '../../stores/settings.store';

const UNIT_OPTIONS = [
  { value: 'unit', label: 'Unidad' },
  { value: 'kg', label: 'Kilogramo (kg)' },
  { value: 'lb', label: 'Libra (lb)' },
  { value: 'm', label: 'Metro (m)' },
  { value: 'l', label: 'Litro (l)' },
];

const emptyForm: ProductFormData = {
  barcode: '',
  name: '',
  category: '',
  presentation: '',
  unitOfMeasure: 'unit',
  price: 0,
  cost: 0,
  stock: 0,
  stockMin: 0,
  lotNumber: '',
  expirationDate: '',
  sellableByWeight: false,
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [originalStock, setOriginalStock] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const directStockEdit = useSettingsStore(
    (s) => s.settings?.moduleDirectStockEdit !== false,
  );

  useEffect(() => {
    if (!id) return;
    productsApi
      .getById(Number(id))
      .then((p) => {
        setOriginalStock(p.stock);
        setForm({
          barcode: p.barcode,
          name: p.name,
          category: p.category,
          presentation: p.presentation || '',
          unitOfMeasure: p.unitOfMeasure,
          price: Number(p.price),
          cost: Number(p.cost),
          stock: p.stock,
          stockMin: p.stockMin,
          lotNumber: p.lotNumber || '',
          expirationDate: p.expirationDate
            ? p.expirationDate.split('T')[0]
            : '',
          sellableByWeight: p.sellableByWeight,
        });
      })
      .catch(() => toast.error('Error al cargar producto'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const target = e.target;
    const value =
      target.type === 'checkbox'
        ? (target as HTMLInputElement).checked
        : target.type === 'number'
          ? parseFloat(target.value) || 0
          : target.value;
    setForm((prev) => ({ ...prev, [target.name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload: any = {
      ...form,
      presentation: form.presentation || undefined,
      lotNumber: form.lotNumber || undefined,
      expirationDate: form.expirationDate || undefined,
    };

    // If direct stock edit is disabled and we're editing, don't send stock
    if (isEditing && !directStockEdit) {
      delete payload.stock;
    }

    try {
      if (isEditing) {
        await productsApi.update(Number(id), payload);
        toast.success('Producto actualizado');
      } else {
        await productsApi.create(payload);
        toast.success('Producto creado');
      }
      navigate('/products');
    } catch (err: any) {
      const msg = err.response?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const stockDiff = (form.stock ?? 0) - originalStock;

  if (fetching) return <p className="p-6 text-gray-500">Cargando...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-primary mb-6">
        {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Required fields */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Codigo de barras *
            </label>
            <input
              name="barcode"
              value={form.barcode}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nombre *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Categoria *
            </label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Presentacion
            </label>
            <input
              name="presentation"
              value={form.presentation}
              onChange={handleChange}
              placeholder="Ej: botella 750ml, caja 12u"
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Precio *</label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Costo *</label>
            <input
              name="cost"
              type="number"
              step="0.01"
              min="0"
              value={form.cost}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Unidad de medida
            </label>
            <select
              name="unitOfMeasure"
              value={form.unitOfMeasure}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {UNIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stock section */}
        <div className="grid grid-cols-2 gap-4">
          {isEditing && !directStockEdit ? (
            <div>
              <label className="block text-sm font-medium mb-1">Stock actual</label>
              <div className={`text-lg font-bold ${originalStock < 0 ? 'text-red-600' : ''}`}>
                {originalStock}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Para modificar el stock, usa Entradas de mercancia o Ajustes de inventario.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1">Stock</label>
              <input
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {isEditing && (
                <div className="mt-2 p-2 bg-gray-50 rounded border text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Stock registrado:</span>
                    <span className={`font-semibold ${originalStock < 0 ? 'text-red-600' : ''}`}>
                      {originalStock}
                    </span>
                  </div>
                  {stockDiff !== 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Cambio:</span>
                      <span className={`font-semibold ${stockDiff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {stockDiff > 0 ? '+' : ''}{stockDiff}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t pt-1">
                    <span className="text-gray-500">Stock resultante:</span>
                    <span className={`font-bold ${(form.stock ?? 0) < 0 ? 'text-red-600' : ''}`}>
                      {form.stock}
                    </span>
                  </div>
                  <p className="text-gray-400 pt-1">
                    Este valor reemplaza el stock actual. No se genera registro en ajustes de inventario.
                  </p>
                </div>
              )}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">
              Stock minimo
            </label>
            <input
              name="stockMin"
              type="number"
              min="0"
              value={form.stockMin}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Optional multi-rubro fields */}
        <div className="border-t pt-4 mt-4">
          <p className="text-sm text-gray-500 mb-3">Campos opcionales</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Numero de lote
              </label>
              <input
                name="lotNumber"
                value={form.lotNumber}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Fecha de vencimiento
              </label>
              <input
                name="expirationDate"
                type="date"
                value={form.expirationDate}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                name="sellableByWeight"
                type="checkbox"
                checked={form.sellableByWeight}
                onChange={handleChange}
                className="accent-primary"
              />
              Vendible por peso (granel)
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-white px-6 py-2 rounded hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="border px-6 py-2 rounded hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
