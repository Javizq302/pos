# CLAUDE.md — Sistema POS Multi-Retail (Producto White Label)

> Documento de referencia del proyecto. Combina la visión general del producto con la guía técnica para el desarrollo.

---

## 1. Visión general

Sistema POS + Inventario + Reportes diseñado como **producto vendible a múltiples clientes** del sector retail (colmados, licor stores, farmacias, ferreterías, tiendas generales).

Cada cliente recibe **su propia instalación local** en su PC. El sistema se personaliza (color principal, logo, nombre del negocio) desde el panel de administración, sin necesidad de tocar código.

**Pilares del producto:**

- **Local-first:** opera sin internet, en LAN, en una sola PC
- **White label:** branding configurable por el dueño
- **Multi-rubro:** modelo de datos genérico que sirve a varios tipos de retail
- **Una caja por instalación:** 1 PC = 1 negocio
- **Cero mensualidad obligatoria:** pago único + soporte opcional

---

## 2. Decisiones de alcance (definitivas)

| Tema                           | Decisión                                                                  |
| ------------------------------ | ------------------------------------------------------------------------- |
| Modelo de venta                | **Pago único por instalación** (no SaaS)                                  |
| Tipo de negocios soportados    | **Retail general** (colmados, licor stores, farmacias, ferreterías, etc.) |
| Personalización vía backoffice | **Color principal, logo, nombre del negocio**                             |
| Quién configura el branding    | **El admin del cliente, desde su panel**                                  |
| Facturación con NCF / DGII     | **No aplica** (comprobante de venta simple)                               |
| Facturación electrónica (e-CF) | **No aplica**                                                             |
| Cantidad de cajas simultáneas  | **1 sola por instalación**                                                |
| Crédito a clientes (fiado)     | **No** (todo al contado)                                                  |
| Órdenes de compra formales     | **No** (entrada de mercancía simple)                                      |
| Multi-moneda                   | **No** (DOP por defecto, configurable a futuro)                           |
| Multi-idioma                   | **No** (español solamente)                                                |

---

## 3. Estrategia multi-rubro (importante)

### El reto

Diferentes retails tienen necesidades distintas:

| Rubro          | Necesidad especial                         |
| -------------- | ------------------------------------------ |
| Licor store    | Presentaciones (botella, caja, six-pack)   |
| Colmado        | Venta por unidad y a granel                |
| Farmacia       | Lotes y fechas de vencimiento (crítico)    |
| Ferretería     | Venta por unidad o por medida (metros, kg) |
| Tienda general | Categorías muy variadas                    |

### Solución adoptada: campos opcionales en el modelo base

El modelo de `Product` incluye desde el día 1 campos que cubren los rubros más comunes. Si el cliente no los necesita, los deja vacíos y la UI no los muestra.

**Campos opcionales clave:**

- `presentation` (texto libre: "botella 750ml", "caja 12u", "metro", etc.)
- `unit_of_measure` (`unit`, `kg`, `lb`, `m`, `l`, etc., default: `unit`)
- `lot_number` (lote, opcional, para farmacias)
- `expiration_date` (fecha de vencimiento, opcional)
- `sellable_by_weight` (booleano, para venta a granel)

**Lo que NO se construye en v1:**

- Alertas automáticas de vencimiento por lote (se añade si llega cliente farmacia)
- Cálculo de venta por peso con báscula integrada (se añade si llega cliente colmado/carnicería)
- Manejo FIFO/LIFO de lotes (a futuro)

**Filosofía:** modelo de datos preparado, lógica añadida solo cuando hay cliente que pague por ella.

---

## 4. Arquitectura

### Topología (por cliente instalado)

- **1 PC todo-en-uno:** corre backend + base de datos + frontend + actúa como caja
- **PC administrativa del dueño (opcional):** se conecta vía navegador a la IP local de la PC principal (ej. `http://192.168.1.100`)
- **Red local:** WiFi o cable
- **Internet:** solo para backups a la nube y, opcionalmente, validación de licencia

### Diagrama lógico

```
┌─────────────────────────────────────────────────────┐
│              PC PRINCIPAL (Caja)                    │
│  ┌──────────────────────────────────────────────┐   │
│  │  Docker:                                     │   │
│  │   ├─ Container: PostgreSQL                   │   │
│  │   ├─ Container: Backend (NestJS)             │   │
│  │   └─ Container: Frontend (React + Nginx)     │   │
│  │                                              │   │
│  │  Nativo (fuera de Docker):                   │   │
│  │   └─ Print Bridge (Node.js + USB scanner)    │   │
│  └──────────────────────────────────────────────┘   │
│         │                    │                      │
│    [Scanner USB]      [Impresora térmica]           │
│                       [Gaveta de dinero]            │
└─────────────────────────────────────────────────────┘
                     │
              (LAN / WiFi)
                     │
┌─────────────────────────────────────────────────────┐
│          PC ADMINISTRATIVA (Dueño)                  │
│             Solo navegador web                      │
└─────────────────────────────────────────────────────┘
```

---

## 5. Stack tecnológico

| Capa          | Tecnología                              | Notas                                 |
| ------------- | --------------------------------------- | ------------------------------------- |
| Backend       | Node.js + NestJS                        | TypeScript, modular                   |
| Base de Datos | PostgreSQL 16+                          | Robusta, transaccional                |
| Frontend      | React 18+ (Vite)                        | SPA                                   |
| ORM           | Prisma                                  | DX superior, migraciones simples      |
| Estilos       | TailwindCSS + CSS variables             | **Variables CSS para color dinámico** |
| Print Bridge  | Node.js + `node-thermal-printer`        | **Nativo, fuera de Docker**           |
| Scanner       | Funciona nativo como teclado (HID)      | No requiere librería                  |
| Contenedores  | Docker + docker-compose                 | Backend, frontend y DB                |
| Backup        | `pg_dump` + script a USB y Google Drive | Diario automático                     |
| Instalador    | Script bash/PowerShell + Docker         | Un solo comando para instalar         |

### Branding dinámico — cómo funciona técnicamente

**Color principal:**

- Se guarda en tabla `settings` como hex (ej. `#1E40AF`)
- Frontend lo aplica vía **CSS custom properties** (`--color-primary`) inyectadas en `:root` al cargar
- Tailwind se configura para usar esas variables (`bg-primary` → `var(--color-primary)`)
- Cambio en tiempo real sin recompilar

**Logo:**

- Subida desde el panel admin
- Se guarda en disco (`/uploads/logo.png`) o como base64 en DB (para que esté en el backup)
- Se muestra en: navbar, login, comprobantes impresos
- Recomendación: máx 500KB, PNG con fondo transparente

**Nombre del negocio:**

- Texto en `settings.business_name`
- Aparece en: navbar, título del navegador, comprobantes

---

## 6. Estrategia Docker

### Por qué Docker

- Despliegue reproducible en la PC de cada cliente
- Misma configuración en dev y producción
- Fácil de actualizar (rebuild + restart)
- Aislamiento de dependencias
- **Crítico para producto multi-cliente:** instalas con un comando

### Estructura de contenedores (separados)

```
proyecto/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── src/
├── print-bridge/          ← NO va en Docker
│   ├── package.json
│   ├── install.md
│   └── src/
├── installer/             ← Scripts de instalación por cliente
│   ├── install.sh         (Linux)
│   ├── install.ps1        (Windows)
│   └── README.md
├── scripts/
│   ├── backup.sh
│   ├── restore.sh
│   └── update.sh
└── CLAUDE.md
```

### Por qué el print-bridge NO va en Docker

Hardware USB es un dolor de cabeza en Docker:

1. **Passthrough USB es frágil:** requiere `--device`, `--privileged` o reglas udev. En Windows con Docker Desktop simplemente **no funciona** (WSL2 no expone USB sin `usbipd-win`).
2. **Reconexiones:** si el cajero desconecta y reconecta la impresora, el contenedor pierde el device.
3. **Soporte multi-cliente:** cada cliente puede tener impresora diferente; configurar passthrough cliente por cliente es insostenible.

**Solución:** print-bridge nativo, instalado con PM2 (Linux/Mac) o como Windows Service (NSSM o `node-windows`). El frontend lo llama vía `http://localhost:9100`. ~50 líneas de código.

### docker-compose.yml (referencia)

```yaml
version: "3.9"

services:
  postgres:
    image: postgres:16-alpine
    container_name: pos_db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - pos_net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: pos_backend
    restart: unless-stopped
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
      INSTANCE_ID: ${INSTANCE_ID} # ID único por cliente
    ports:
      - "3000:3000"
    networks:
      - pos_net
    volumes:
      - ./backups:/app/backups
      - ./uploads:/app/uploads # Para logos

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: pos_frontend
    restart: unless-stopped
    depends_on:
      - backend
    ports:
      - "80:80"
    networks:
      - pos_net

networks:
  pos_net:
    driver: bridge

volumes:
  postgres_data:
```

### Comandos comunes

```bash
# Instalar para un cliente nuevo
./installer/install.sh

# Levantar todo
docker-compose up -d

# Ver logs
docker-compose logs -f backend

# Actualizar a nueva versión
./scripts/update.sh

# Backup manual
docker exec pos_db pg_dump -U $DB_USER $DB_NAME > backup_$(date +%F).sql

# Restaurar
cat backup.sql | docker exec -i pos_db psql -U $DB_USER $DB_NAME
```

---

## 7. Módulos del sistema

### 7.1 POS / Facturación

**Pantalla principal de venta:**

- Input siempre enfocado para scanner
- Búsqueda alternativa por nombre o código manual
- Carrito con: producto, cantidad, precio unitario, descuento por línea, subtotal
- Descuento global a la venta
- Métodos de pago: efectivo, tarjeta, transferencia, mixto
- Cálculo automático de cambio
- Impresión de comprobante al cerrar venta (con branding del cliente)
- Anulación de venta solo con permiso Admin

**Apertura / cierre de caja:**

- Monto inicial en efectivo
- Cierre: efectivo contado vs efectivo esperado
- Diferencia registrada para auditoría
- Reporte de cierre imprimible

### 7.2 Inventario

**Catálogo de productos (modelo genérico multi-rubro):**

- Código de barras (único)
- Nombre
- Categoría (definida por el cliente)
- Presentación (texto libre)
- Unidad de medida (unit, kg, lb, m, l)
- Precio de venta
- Costo
- Stock actual
- Stock mínimo
- Imagen (opcional)
- **Lote** (opcional, para futuras farmacias)
- **Fecha de vencimiento** (opcional, para futuras farmacias)
- **Vendible por peso** (booleano, default false)

**Entradas de mercancía:**

- Fecha, proveedor (texto libre), items
- Actualiza stock automáticamente

**Ajustes manuales:**

- Tipo: merma, rotura, conteo físico, vencimiento, otro
- Cantidad, motivo, usuario, fecha

**Alertas:**

- Stock bajo
- (Futuro) Productos próximos a vencer

**Proveedores:**

- Lista simple: nombre + teléfono + notas

### 7.3 Reportes Dinámicos

- Ventas por período (día, semana, mes, custom)
- Productos más y menos vendidos
- Margen de ganancia
- Inventario valorizado
- Cuadre de caja diario
- Historial de ajustes
- **Todos los reportes incluyen el branding del cliente al exportar**

### 7.4 Configuración / Admin

**Usuarios y roles:**

- **Admin:** acceso total
- **Cajero:** solo POS + apertura/cierre de su caja

**Datos del negocio (editables desde panel):**

- Nombre del negocio
- Dirección, teléfono, RNC (opcional, para mostrar en comprobante)
- **Logo** (subida de imagen, máx 500KB)
- **Color principal** (color picker hex)
- Mensaje pie de comprobante

**Backup:**

- Manual y automático diario
- Copia a USB y opcionalmente Google Drive

---

## 8. Modelo de datos (preliminar)

```
users
  id, username, password_hash, role, active, created_at

products
  id, barcode, name, category, presentation,
  unit_of_measure, price, cost, stock, stock_min,
  image_url, lot_number, expiration_date,
  sellable_by_weight, active, created_at

suppliers
  id, name, phone, notes

stock_entries
  id, supplier_id, date, user_id, total_cost, notes

stock_entry_items
  id, stock_entry_id, product_id, quantity, unit_cost

stock_adjustments
  id, product_id, type, quantity, reason, user_id, date

sales
  id, date, user_id, subtotal, discount, total,
  payment_method, status, voided_by, voided_at

sale_items
  id, sale_id, product_id, quantity, unit_price,
  line_discount, subtotal

sale_payments
  id, sale_id, method, amount

cash_register_sessions
  id, user_id, opened_at, opening_amount,
  closed_at, expected_cash, counted_cash, difference

settings  ← Clave para el white label
  id, business_name, address, phone, rnc,
  logo_url, primary_color, receipt_footer,
  currency_symbol, updated_at

license  ← Para gestión de licencia (ver sección 11)
  id, instance_id, client_name, activated_at,
  expires_at, last_validated_at
```

---

## 9. Sistema de licenciamiento (importante para producto)

Como ahora es producto vendible, necesitas controlar quién tiene una instalación legítima.

### Opciones, de simple a sofisticada

**Nivel 1 — Honor system (recomendado para empezar):**

- Sin licencia técnica
- El cliente firma contrato, te paga, le instalas
- Confías en buena fe (en RD es lo más realista para empezar)
- **Pros:** simple, cero infraestructura
- **Contras:** alguien podría copiar tu instalación

**Nivel 2 — Licencia local con clave:**

- Generas una clave única por cliente al instalar
- Guardas hash en la DB y validas al iniciar
- No requiere internet
- **Pros:** dificulta copia casual
- **Contras:** un técnico con acceso puede saltarla

**Nivel 3 — Validación online periódica:**

- Cada X días, el sistema "llama a casa" para validar licencia activa
- Si no valida en 30 días, entra en modo restringido
- Requiere un servidor central tuyo
- **Pros:** control real, puedes desactivar a clientes morosos
- **Contras:** infraestructura adicional, dependencia de internet

**Recomendación inicial:** **Nivel 1**. En tu primer año, enfócate en construir y vender. Si el producto crece, migras a Nivel 2 o 3.

---

## 10. Hardware necesario (por cliente)

| Item                            | Rango RD$           | Notas                         |
| ------------------------------- | ------------------- | ----------------------------- |
| PC principal (mini PC o laptop) | 20,000 - 30,000     | SSD obligatorio, 8GB RAM mín. |
| Scanner USB tipo pistola        | 1,500 - 3,000       | HID estándar                  |
| Impresora térmica 80mm ESC/POS  | 4,000 - 8,000       | USB                           |
| Gaveta de dinero                | 2,000 - 3,000       | Conectada a impresora         |
| UPS                             | 3,000 - 5,000       | **No negociable**             |
| Disco externo USB               | 1,500 - 2,500       | Backups                       |
| Router WiFi                     | (existente o 2,000) |                               |
| **Total estimado**              | **34,000 - 53,500** |                               |

---

## 11. Modelo de negocio sugerido

Como es producto vendible, considera estos esquemas:

### Esquema A — Pago único (alineado con la decisión actual)

- **Licencia + instalación + capacitación + 3 meses soporte:** RD$80,000 - RD$150,000
- **Soporte mensual posterior:** RD$3,000 - RD$6,000/mes (opcional)
- **Actualizaciones:** incluidas en soporte, o pago único por mayor
- **Pros:** cliente lo siente "suyo", competes con SaaS por costo total
- **Contras:** ingreso no recurrente

### Esquema B — Pago único reducido + mensualidad obligatoria

- **Instalación:** RD$30,000 - RD$50,000
- **Mensualidad:** RD$2,500 - RD$5,000 (incluye soporte, backups, actualizaciones)
- **Pros:** ingreso recurrente, alineado con SaaS modernos
- **Contras:** algunos clientes prefieren pagar todo de una

### Tu propuesta de valor vs SaaS (Loyverse, Square)

- Sin mensualidad obligatoria (con Esquema A)
- Funciona sin internet
- Datos propios, no en servidores ajenos
- Soporte local en español
- Personalización a medida si crece

---

## 12. Riesgos y mitigaciones

| Riesgo                                            | Mitigación                                                   |
| ------------------------------------------------- | ------------------------------------------------------------ |
| Falla del disco / pérdida de datos                | Backup diario USB + Google Drive                             |
| Apagón corrompe DB en venta                       | UPS obligatorio + PostgreSQL WAL                             |
| Scanner se daña                                   | Sistema permite digitar código manual                        |
| Impresora se daña                                 | Venta se guarda; reimprime después                           |
| Cliente revende tu sistema sin pagar              | Licenciamiento (ver sección 9)                               |
| Cliente necesita feature de su rubro no soportada | Modelo de datos genérico permite extender; cobrar desarrollo |
| Cliente cambia branding y queda feo               | Validar color picker (contraste mínimo) y dar plantillas     |
| Soporte se vuelve carga si tienes muchos clientes | Documentación clara + actualizaciones automatizadas          |
| PC del cliente se daña completamente              | Backup permite restaurar en otra PC en < 1h                  |

---

## 13. Plan de desarrollo (fases)

### Fase 0 — Diseño y fundamentos (1-2 semanas)

- Modelo de datos final (con campos opcionales multi-rubro)
- Sistema de branding dinámico (CSS variables + Tailwind)
- Mockups de pantallas clave
- Setup repo, Docker, instalador básico

### Fase 1 — POS + Catálogo + Branding (4-5 semanas)

- Auth y roles
- CRUD de productos (con campos opcionales)
- Pantalla de venta funcional con scanner
- Print bridge + impresión térmica con branding del cliente
- Apertura y cierre de caja
- **Panel de configuración con color/logo/nombre**

### Fase 2 — Inventario completo (2-3 semanas)

- Entrada de mercancía
- Ajustes manuales
- Alertas de stock bajo
- Proveedores

### Fase 3 — Reportes (2-3 semanas)

- Reportes definidos
- Exportación Excel/PDF (con branding)
- Dashboard

### Fase 4 — Instalador y empaquetado (1-2 semanas)

- Script de instalación automatizado
- Documentación para nuevos clientes
- Proceso de actualización
- Sistema de backup probado en entornos reales

### Fase 5 — Primer cliente piloto (2 semanas)

- Instalación en el licor store original
- Ajustes según uso real
- Capacitación
- Documentación de usuario final

**Total estimado: 12-17 semanas** (3-4 meses dedicado)

---

## 14. Convenciones de código

### Backend (NestJS)

- Arquitectura modular: cada módulo en su carpeta
- DTOs con `class-validator` para todas las entradas
- Servicios contienen lógica de negocio
- Errores estandarizados con `HttpException`
- Logs estructurados (JSON) para producción

### Frontend (React)

- Componentes funcionales con hooks
- Estado global con Zustand
- Routing con React Router
- API centralizada en `src/api/`
- **Tema dinámico:** hook `useTheme()` que lee `settings` y aplica CSS vars
- Toast notifications con `sonner`

### Base de datos

- Migraciones versionadas con Prisma
- `snake_case` para tablas y columnas
- Soft delete con `deleted_at` donde aplique
- Índices en `barcode`, `sale_id`, `product_id`, `date`

### Git

- Branches: `main` (releases), `develop` (integración), `feature/nombre`
- **Tags semánticos:** `v1.0.0`, `v1.1.0` — cada release etiquetada
- PRs con descripción y screenshots si es UI

---

## 15. Variables de entorno

`.env.example`:

```env
# Database
DB_USER=pos_admin
DB_PASSWORD=cambiar_en_produccion
DB_NAME=pos_system
DATABASE_URL=postgresql://pos_admin:cambiar_en_produccion@postgres:5432/pos_system

# Backend
NODE_ENV=production
PORT=3000
JWT_SECRET=cambiar_por_string_largo_aleatorio
JWT_EXPIRES_IN=12h

# Instancia (único por cliente)
INSTANCE_ID=cliente_xyz_001
INSTANCE_NAME="Licor Store XYZ"

# Print bridge
PRINT_BRIDGE_URL=http://localhost:9100

# Backups
BACKUP_DIR=/app/backups
BACKUP_USB_PATH=/mnt/usb_backup
GDRIVE_FOLDER_ID=opcional

# Branding (defaults iniciales, el admin lo cambia luego)
DEFAULT_PRIMARY_COLOR=#1E40AF
DEFAULT_BUSINESS_NAME="Mi Negocio"
```

---

## 16. Estrategia de instalación por cliente

Cuando vendes a un cliente nuevo, el flujo es:

1. **Pre-venta:** identificar tipo de negocio y necesidades especiales
2. **Hardware:** asesorar qué comprar (lista de la sección 10)
3. **Instalación in situ:**
   - Instalar Docker en la PC
   - Clonar repo o copiar release
   - Correr `./installer/install.sh`
   - Configurar `.env` con `INSTANCE_ID` único
   - Levantar contenedores
   - Instalar print-bridge nativo (con PM2 o Windows Service)
   - Conectar scanner, impresora, gaveta
   - Configurar red local (IP fija recomendada)
4. **Configuración inicial:**
   - Crear usuario Admin
   - Subir logo, configurar color, nombre del negocio
   - Cargar productos iniciales (CSV import recomendado)
5. **Capacitación:** 1-2 sesiones con dueño y cajeros
6. **Backup automático:** configurar tarea programada
7. **Documentación:** dejar manual de usuario impreso

**Meta:** que una instalación completa tome **medio día por cliente**.

---

## 17. Notas para el desarrollo asistido por Claude

- **Proyecto en español**, pero código y commits deben ser en inglés comentarios tambien
- **Prioriza simplicidad:** es un POS para 1 caja, no Amazon
- **Multi-rubro genérico, no específico:** no asumas "licor", asume "producto"
- **Branding desde día 1:** todo componente debe usar CSS vars, no colores hardcoded
- **Cada feature debe ser testeable por usuario no técnico**
- **Errores claros y en español** para el usuario final
- **POS debe ser rapidísimo:** menos de 200ms entre scanner y producto en pantalla
- **Nunca bloquees una venta** por problemas secundarios (impresora caída, etc.)
- **Pensar en mantenibilidad:** vas a soportar varios clientes con la misma base de código

---

## 18. Pendientes / decisiones futuras

- [ ] Decidir entre Zustand y Redux Toolkit (preferencia: Zustand)
- [ ] Definir librería exacta para PDF (pdfkit vs puppeteer)
- [ ] Modelo final de DB con todas las relaciones
- [ ] Diseño UI/UX (mockups) de pantalla de venta y panel de configuración
- [ ] Estrategia exacta de backup a Google Drive (rclone vs API)
- [ ] PM2 o Windows Service para print-bridge en producción
- [ ] Plantilla de comprobante térmico (cabecera con logo + nombre)
- [ ] Validación de contraste mínimo en el color picker (accesibilidad)
- [ ] Sistema de actualización: ¿manual SSH o panel admin?
- [ ] Versión inicial del instalador (Windows-first o Linux-first)

---

## 19. Posibles módulos futuros (post-v1)

Estos NO se construyen ahora, pero el diseño los contempla:

- **Multi-sucursal** (varios locales sincronizados)
- **Multi-caja** (varias cajas en mismo local)
- **Fidelización de clientes** (puntos, descuentos por cliente)
- **Crédito a clientes** (cuentas por cobrar)
- **Compras formales** (órdenes de compra a proveedores)
- **NCF / DGII / e-CF** (facturación fiscal en RD)
- **Vencimientos automáticos** (alertas para farmacias)
- **Venta por peso** (integración con báscula)
- **App móvil para reportes** (dueño revisa desde el celular)
- **Multi-moneda** (USD/DOP)
- **Multi-idioma** (inglés)

Cada uno es un módulo cobrable aparte cuando llegue cliente que lo pida.

---

**Última actualización:** Mayo 2026
**Estado del proyecto:** Diseño / Pre-desarrollo
**Modelo:** Producto white label para retail
