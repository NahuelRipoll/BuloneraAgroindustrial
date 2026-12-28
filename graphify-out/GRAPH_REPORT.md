# Graph Report - BuloneraAgroindustrial  (2026-12-28)

## Corpus Check
- 135 files · ~83,007 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 763 nodes · 1632 edges · 40 communities (33 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Config y Ruteo
- Supabase y Páginas Admin
- Estilos y Pedidos
- Validación MercadoPago
- Playwright y Checkout API
- Demo y Setup MercadoPago
- Núcleo Administrador Productos
- Admin Respaldos
- Formulario Alta de Productos
- Gestión de Precios
- Tests Seguridad Catálogo
- Configuración TypeScript
- Importación Excel y Tests
- Páginas Módulos Admin
- Tests Storefront Framing
- Herramientas Admin Productos
- Gestor de Fotos
- Package.json y Dev Deps
- Tests Rutas MercadoPago
- Scripts npm
- Tests Catálogo Storefront
- Tests DB MercadoPago
- Dependencias Runtime
- Configuración Playwright
- Generador Plantilla Productos
- Tests Formato Respaldos
- Tests Vista Previa Fotos
- Parser PDF de Precios
- Tests E2E MercadoPago
- Generador Workbook Precios
- Docs Seguridad y Respaldos
- Tests E2E Productos UI
- Contexto Carrito
- Ruta Contacto
- Layout Admin
- Página Productos
- Layout Búsqueda
- Layout Compra
- Layout Local
- Reglas Agente Next.js

## God Nodes (most connected - your core abstractions)
1. `ProductAdmin()` - 59 edges
2. `react` - 32 edges
3. `next` - 31 edges
4. `createSupabaseBrowserClient()` - 29 edges
5. `lucide-react` - 24 edges
6. `CartDrawer()` - 24 edges
7. `formatCurrency()` - 20 edges
8. `AdminAuthGate()` - 19 edges
9. `ProductPriceManager()` - 16 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Bucket product-images / storefront` --semantically_similar_to--> `Bucket público product-images (Supabase Storage)`  [INFERRED] [semantically similar]
  docs/nosotros-carousel.md → supabase/README.md
- `Migración 202610270001_storefront_gallery.sql` --conceptually_related_to--> `Configuración de Supabase — README`  [INFERRED]
  docs/nosotros-carousel.md → supabase/README.md
- `Migración 202610300001_manual_price_protection.sql` --conceptually_related_to--> `Configuración de Supabase — README`  [INFERRED]
  docs/pendientes.md → supabase/README.md
- `save_catalog_product — función transaccional de Supabase` --conceptually_related_to--> `Configuración de Supabase — README`  [INFERRED]
  docs/product-admin-modules.md → supabase/README.md
- `Migración 202610300002_mercadopago_confirmation_validation.sql` --conceptually_related_to--> `Configuración de Supabase — README`  [INFERRED]
  docs/mercado-pago-validacion-2026-10-30.md → supabase/README.md

## Import Cycles
- None detected.

## Communities (40 total, 7 thin omitted)

### Community 0 - "Config y Ruteo"
Cohesion: 0.06
Nodes (65): nextConfig, lucide-react, next, AdvicePage(), inchSizes, metadata, metricWrenches, dynamic (+57 more)

### Community 1 - "Supabase y Páginas Admin"
Cohesion: 0.07
Nodes (44): @supabase/supabase-js, AnalyticsPage(), metadata, AdminStorefrontPage(), metadata, AdminPage(), metadata, ProductsLayout() (+36 more)

### Community 2 - "Estilos y Pedidos"
Cohesion: 0.10
Nodes (30): react, labels, Order, Orders(), run(), update(), Page(), PaymentResultPage() (+22 more)

### Community 3 - "Validación MercadoPago"
Cohesion: 0.06
Nodes (42): Checkout Pro de Mercado Pago, confirmPayment() — validación de pagos en cliente, Migración 202610300002_mercadopago_confirmation_validation.sql, Pruebas automáticas de pagos (85 total, 38 de pagos), Trabajo pendiente antes de habilitar cobros reales, Validación de Mercado Pago — 30/10/2026, Bucket product-images / storefront, Fotos de Nosotros — editor del carrusel (+34 more)

### Community 4 - "Playwright y Checkout API"
Cohesion: 0.09
Nodes (29): GET(), POST(), runtime, POST(), runtime, accountDetails(), fail(), GET() (+21 more)

### Community 5 - "Demo y Setup MercadoPago"
Cohesion: 0.06
Nodes (40): Mercado Pago Checkout Pro, Demo de Mercado Pago — punto de control (23/10/2026), Rama feature/mercado-pago, Tablas de prueba Mercado Pago (mercadopago_checkouts, mercadopago_test_orders, mercadopago_test_order_items), Migración 202610230001_mercadopago_test.sql, Trabajo pendiente para cobros reales (Mercado Pago), Preview de Vercel (feature/mercado-pago), Webhook Mercado Pago (/api/mercadopago/webhook) (+32 more)

### Community 6 - "Núcleo Administrador Productos"
Cohesion: 0.12
Nodes (25): ProductAdmin(), addImageUrl(), addQuickProducts(), addVariant(), deleteProduct(), deleteProducts(), handleModalAdjustPercent(), handleModalCopyBasePrice() (+17 more)

### Community 7 - "Admin Respaldos"
Cohesion: 0.19
Nodes (24): AdminBackupsPage(), metadata, Backup, CatalogBackupsAdmin(), chooseFile(), create(), restore(), PendingRestore (+16 more)

### Community 8 - "Formulario Alta de Productos"
Cohesion: 0.17
Nodes (21): addImageFiles(), ProductEntry(), addPhotos(), submit(), labels, ProductQuickEntry(), add(), create() (+13 more)

### Community 9 - "Gestión de Precios"
Cohesion: 0.18
Nodes (20): adjustSelectedPrices(), methods, Product, ProductPriceManager(), prepare(), read(), run(), save() (+12 more)

### Community 10 - "Tests Seguridad Catálogo"
Cohesion: 0.11
Nodes (12): @electric-sql/pglite@^0.5.12, @electric-sql/pglite, assert, images, { PGlite }, { readFileSync }, { test, before, beforeEach, after }, variants (+4 more)

### Community 11 - "Configuración TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "Importación Excel y Tests"
Cohesion: 0.12
Nodes (12): assert, entry, imports, item(), pdf, pdfItems(), prices, { randomUUID } (+4 more)

### Community 13 - "Páginas Módulos Admin"
Cohesion: 0.17
Nodes (10): read-excel-file@^9.3.10, read-excel-file, DraftProduct, discardPending(), saveImportedPrices(), loadAdminCatalog(), mergeAdminDrafts(), isPriceImportProtected() (+2 more)

### Community 14 - "Tests Storefront Framing"
Cohesion: 0.12
Nodes (11): assert, context, { readFileSync }, source, { stripTypeScriptTypes }, { test }, vm, context (+3 more)

### Community 15 - "Herramientas Admin Productos"
Cohesion: 0.21
Nodes (15): readCatalogFile(), boltMeasure(), result(), decimal(), downloadCatalogPriceTemplate(), downloadCsv(), downloadProductMeasureTemplate(), DraftProduct (+7 more)

### Community 16 - "Gestor de Fotos"
Cohesion: 0.24
Nodes (14): PhotoFile, Product, ProductPhotoManager(), addFiles(), patch(), remove(), save(), buildPhotoPreview() (+6 more)

### Community 17 - "Package.json y Dev Deps"
Cohesion: 0.18
Nodes (14): devDependencies, fflate@0.8.3, @types/node@latest, @types/react@latest, @types/react-dom@latest, typescript@latest, name, private (+6 more)

### Community 18 - "Tests Rutas MercadoPago"
Cohesion: 0.16
Nodes (10): assert, { createHmac }, { readFileSync }, route(), statusRoute(), { stripTypeScriptTypes }, { test }, vm (+2 more)

### Community 19 - "Scripts npm"
Cohesion: 0.14
Nodes (14): scripts, build, convertir:precios, dev, lint, postinstall, prebuild, predev (+6 more)

### Community 20 - "Tests Catálogo Storefront"
Cohesion: 0.14
Nodes (7): assert, { availablePrice, comparePrices }, { formatCurrency, toCents }, { readFileSync }, { stripTypeScriptTypes }, { test }, vm

### Community 21 - "Tests DB MercadoPago"
Cohesion: 0.17
Nodes (10): assert, confirm(), { createHmac }, integration(), line, { PGlite }, { readFileSync }, { stripTypeScriptTypes } (+2 more)

### Community 22 - "Dependencias Runtime"
Cohesion: 0.18
Nodes (11): dependencies, lucide-react@latest, next@^16.5.3, pdfjs-dist@6.4.299, react@latest, react-dom@latest, @supabase/supabase-js@^2.116.0, @vercel/analytics@^2.0.1 (+3 more)

### Community 23 - "Configuración Playwright"
Cohesion: 0.18
Nodes (7): @playwright/test@^1.64.1, { defineConfig }, { defineConfig }, port, @playwright/test, cart, { test, expect }

### Community 24 - "Generador Plantilla Productos"
Cohesion: 0.20
Nodes (6): articles, instructions, lists, outputDir, variants, workbook

### Community 25 - "Tests Formato Respaldos"
Cohesion: 0.22
Nodes (8): archive(), assert, context, { readFileSync }, snapshot(), { stripTypeScriptTypes }, { test }, vm

### Community 26 - "Tests Vista Previa Fotos"
Cohesion: 0.20
Nodes (7): assert, context, { readFileSync }, source, { stripTypeScriptTypes }, { test }, vm

### Community 27 - "Parser PDF de Precios"
Cohesion: 0.33
Nodes (6): parsePdfInventoryPage(), parsePdfPricePage(), PdfInventoryRow, PdfPagePrices, PdfPriceRow, PdfTextItem

### Community 28 - "Tests E2E MercadoPago"
Cohesion: 0.22
Nodes (7): assert, { createHmac }, loadCheckout(), { readFileSync }, { stripTypeScriptTypes }, { test }, vm

### Community 29 - "Generador Workbook Precios"
Cohesion: 0.54
Nodes (6): column(), consolidateInventory(), priceCsv(), workbookBytes(), xml(), main()

### Community 30 - "Docs Seguridad y Respaldos"
Cohesion: 0.29
Nodes (6): Panel /admin/respaldos, Sistema de respaldos del catálogo, Migración catalog_protection (202610270002_catalog_protection.sql), Bucket product-images (Supabase Storage), Función SQL save_catalog_product, Catálogo de Supabase (productos, variantes, imágenes)

### Community 31 - "Tests E2E Productos UI"
Cohesion: 0.33
Nodes (4): fixture(), { readFileSync, existsSync }, setup(), { test, expect }

### Community 33 - "Ruta Contacto"
Cohesion: 0.83
Nodes (3): clean(), escapeHtml(), POST()

## Knowledge Gaps
- **35 isolated node(s):** `Next.js Agent Rules`, `Next.js Guide (node_modules/next/dist/docs/)`, `Función SQL save_catalog_product`, `Bucket product-images (Supabase Storage)`, `Panel /admin/respaldos` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 305 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Config y Ruteo` to `Supabase y Páginas Admin`, `Estilos y Pedidos`, `Playwright y Checkout API`, `Admin Respaldos`, `Formulario Alta de Productos`, `Páginas Módulos Admin`, `Package.json y Dev Deps`, `Dependencias Runtime`, `Ruta Contacto`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **What connects `Next.js Agent Rules`, `Next.js Guide (node_modules/next/dist/docs/)`, `Función SQL save_catalog_product` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Config y Ruteo` be split into smaller, more focused modules?**
  _Cohesion score 0.05623762376237624 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Estilos y Pedidos` to `Config y Ruteo`, `Supabase y Páginas Admin`, `Admin Respaldos`, `Formulario Alta de Productos`, `Gestión de Precios`, `Páginas Módulos Admin`, `Gestor de Fotos`, `Package.json y Dev Deps`, `Dependencias Runtime`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Should `Supabase y Páginas Admin` be split into smaller, more focused modules?**
  _Cohesion score 0.0662004662004662 - nodes in this community are weakly interconnected._
- **Why does `read-excel-file` connect `Páginas Módulos Admin` to `Importación Excel y Tests`, `Herramientas Admin Productos`, `Package.json y Dev Deps`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Estilos y Pedidos` be split into smaller, more focused modules?**
  _Cohesion score 0.09565217391304348 - nodes in this community are weakly interconnected._