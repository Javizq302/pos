# Flujo de prueba punta a punta

## 1. Login

- Entrar con `admin` / `admin123`
- Verificar que redirige a `/pos`

## 2. Configuracion (`/settings`)

- Cambiar nombre del negocio
- Cambiar color principal → verificar que se aplica en toda la app
- Configurar direccion, telefono, RNC
- Cambiar simbolo de moneda (RD$)
- Editar mensaje del pie de comprobante
- Verificar la vista previa del recibo

## 3. Proveedores (`/suppliers`)

- Crear 2-3 proveedores (nombre, telefono, notas)
- Editar uno
- Eliminar uno

## 4. Productos (`/products`)

- Crear 5-6 productos con barcode, nombre, categoria, precio, costo, stock
- Probar los campos opcionales (presentacion, lote, vencimiento, vendible por peso)
- Editar un producto
- Eliminar un producto (soft delete)
- Verificar busqueda por nombre y por codigo

## 5. Entradas de mercancia (`/inventory/entries`)

- Crear una entrada con proveedor y 2-3 productos
- Verificar que el stock se incremento en `/products`

## 6. Ajustes de inventario (`/inventory/adjustments`)

- Crear ajuste negativo (merma/rotura) → verificar que el stock bajo
- Crear ajuste positivo (conteo fisico) → verificar que subio

## 7. Abrir caja (desde `/pos`)

- Ingresar monto inicial de efectivo
- Verificar que aparece "Caja abierta desde HH:MM"

## 8. Realizar ventas (desde `/pos`)

- Venta 1: buscar producto por nombre → agregar → cobrar con efectivo → verificar cambio
- Venta 2: buscar producto por barcode → agregar varios → cobrar con tarjeta
- Venta 3: multiples productos → descuento global → pago mixto (efectivo + tarjeta)
- Verificar que el stock se descuenta despues de cada venta

## 9. Cerrar caja (desde `/pos`)

- Click "Cerrar Caja" → ingresar efectivo contado
- Verificar que muestra la diferencia

## 10. Reportes

- Reporte de ventas (`/reports/sales`) → seleccionar fecha de hoy → generar
  - Verificar que aparecen las 3 ventas
  - Verificar totales, descuentos, ganancia, desglose por metodo de pago
- Inventario valorizado (`/reports/inventory`)
  - Verificar que los stocks reflejan ventas + entradas + ajustes
  - Verificar valor al costo y a precio de venta

## 11. Navegacion y roles

- Verificar que el sidebar muestra todas las secciones para Admin
- Crear usuario cajero (pendiente: no hay UI para esto aun)
- Login con cajero → verificar que solo ve "Punto de Venta" en el sidebar
