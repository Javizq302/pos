import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { productsApi, Product } from '../../api/products';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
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

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`¿Eliminar "${name}"?`)) return;
    try {
      await productsApi.remove(id);
      toast.success('Producto eliminado');
      fetchProducts();
    } catch {
      toast.error('Error al eliminar producto');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Productos</h1>
        <button
          onClick={() => navigate('/products/new')}
          className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-hover transition-colors"
        >
          + Nuevo Producto
        </button>
      </div>

      <input
        type="text"
        placeholder="Buscar por nombre o codigo..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
      />

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : products.length === 0 ? (
        <p className="text-gray-500">No se encontraron productos</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-light text-left">
                <th className="p-3">Codigo</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Categoria</th>
                <th className="p-3 text-right">Precio</th>
                <th className="p-3 text-right">Costo</th>
                <th className="p-3 text-right">Stock</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="border-b hover:bg-gray-50 transition-colors"
                >
                  <td className="p-3 font-mono text-sm">{p.barcode}</td>
                  <td className="p-3">
                    {p.name}
                    {p.presentation && (
                      <span className="text-gray-400 text-sm ml-1">
                        ({p.presentation})
                      </span>
                    )}
                  </td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3 text-right">{Number(p.price).toFixed(2)}</td>
                  <td className="p-3 text-right">{Number(p.cost).toFixed(2)}</td>
                  <td className="p-3 text-right">
                    <span
                      className={
                        p.stock <= p.stockMin
                          ? 'text-red-600 font-semibold'
                          : ''
                      }
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3 text-center space-x-2">
                    <button
                      onClick={() => navigate(`/products/${p.id}/edit`)}
                      className="text-primary hover:underline text-sm"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
