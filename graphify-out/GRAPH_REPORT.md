# Graph Report - BuloneraAgroindustrial  (2026-12-22)

## Corpus Check
- 145 files · ~85,448 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 833 nodes · 1667 edges · 60 communities (43 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4cf5de12`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ProductAdmin
- createSupabaseBrowserClient
- mercadopago.ts
- react
- product-quick-entry.tsx
- Mercado Pago: pasos para retomar más tarde
- catalog-backups.ts
- lucide-react
- CartDrawer
- Flujo propuesto para la carga masiva del catálogo
- Rediseño integral del administrador de Bulonera Agroindustrial
- catalog-security.test.cjs
- ref_node_fs
- compilerOptions
- product-workspace.test.cjs
- app/page.tsx
- package.json
- [slug]/page.tsx
- mercadopago-routes.test.cjs
- scripts
- storefront-catalog.test.cjs
- Integración de Flexxus ERP con la tienda de Bulonera Agroindustrial
- dependencies
- mercadopago-db.test.cjs
- Integración de Correo Argentino PAQ.AR
- WooCommerce como puente entre Flexxus y Bulonera Agroindustrial
- next
- @playwright/test
- pdf-price-table.ts
- app/layout.tsx
- create-product-template.mjs
- catalog-backup-format.test.cjs
- admin-photo-preview.test.cjs
- storefront-framing.test.cjs
- pdf-a-excel.mjs
- CartContextValue
- Permisos y respaldos del catálogo
- [module]/page.tsx
- products-ui.spec.cjs
- Auditoría de la tienda · 14 de diciembre de 2026
- Convertir el listado PDF del ERP
- Bulk product photos Implementation Plan
- Nosotros photo framing Implementation Plan
- Catalog price matches Implementation Plan
- Pendientes para la próxima sesión
- admin/layout.tsx
- productos/page.tsx
- buscar/layout.tsx
- compra/layout.tsx
- local/layout.tsx
- AGENTS.md
- nosotros-carousel.md
- 2026-10-27-catalog-security-backups.md
- 2026-10-27-nosotros-carousel.md
- 2026-10-27-pdf-to-excel.md
- 2026-10-27-product-admin-modules.md
- 2026-10-30-manual-price-protection.md
- 2026-10-30-mercadopago-validation.md
- 2026-10-30-merge-production.md
- README.md

## God Nodes (most connected - your core abstractions)
1. `ProductAdmin()` - 59 edges
2. `react` - 32 edges
3. `next` - 31 edges
4. `createSupabaseBrowserClient()` - 29 edges
5. `CartDrawer()` - 24 edges
6. `lucide-react` - 22 edges
7. `formatCurrency()` - 20 edges
8. `AdminAuthGate()` - 19 edges
9. `ProductPriceManager()` - 16 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Problemas encontrados y corregidos en la rama de pruebas` --references--> `confirmPayment()`  [INFERRED]
  docs/mercado-pago-validacion-2026-10-30.md → src/lib/mercadopago.ts
- `Mercado Pago: entorno de pruebas` --references--> `paymentConfig()`  [INFERRED]
  docs/mercado-pago-pruebas.md → src/lib/mercadopago.ts
- `activeOrders()` --indirect_call--> `key()`  [INFERRED]
  src/components/pending-checkout.tsx → src/components/stock-manager.tsx
- `saveOrder()` --indirect_call--> `key()`  [INFERRED]
  src/components/pending-checkout.tsx → src/components/stock-manager.tsx
- `addImageFiles()` --indirect_call--> `optimizeImage()`  [INFERRED]
  src/components/product-admin.tsx → src/lib/admin-product-tools.ts

## Import Cycles
- None detected.

## Communities (60 total, 17 thin omitted)

### Community 0 - "ProductAdmin"
Cohesion: 0.06
Nodes (74): DraftProduct, ProductAdmin(), addImageFiles(), addImageUrl(), addQuickProducts(), addVariant(), adjustSelectedPrices(), deleteProduct() (+66 more)

### Community 1 - "createSupabaseBrowserClient"
Cohesion: 0.08
Nodes (38): @supabase/supabase-js, AnalyticsPage(), metadata, AdminStorefrontPage(), metadata, AdminPage(), metadata, ProductsLayout() (+30 more)

### Community 2 - "mercadopago.ts"
Cohesion: 0.08
Nodes (29): GET(), POST(), runtime, POST(), runtime, accountDetails(), fail(), GET() (+21 more)

### Community 3 - "react"
Cohesion: 0.12
Nodes (28): react, labels, Order, Orders(), run(), update(), Page(), PaymentResultPage() (+20 more)

### Community 4 - "product-quick-entry.tsx"
Cohesion: 0.12
Nodes (35): ProductEntry(), patch(), photo(), submit(), PhotoFile, Product, ProductPhotoManager(), addFiles() (+27 more)

### Community 5 - "Mercado Pago: pasos para retomar más tarde"
Cohesion: 0.06
Nodes (29): Configuración conservada, Demo de Mercado Pago — punto de control, Dónde quedan los movimientos, Enlace para mostrar al cliente, Qué quedó comprobado, Recorrido de la demostración, Trabajo pendiente para cobros reales, 1. Aplicar la corrección en Supabase (+21 more)

### Community 6 - "catalog-backups.ts"
Cohesion: 0.19
Nodes (24): AdminBackupsPage(), metadata, Backup, CatalogBackupsAdmin(), chooseFile(), create(), restore(), PendingRestore (+16 more)

### Community 7 - "lucide-react"
Cohesion: 0.18
Nodes (17): lucide-react, LocalProductDetail(), ProductCard(), normalize(), rubroGroups, ShopCatalog(), boltDiameters, boltLengths (+9 more)

### Community 8 - "CartDrawer"
Cohesion: 0.18
Nodes (17): AdvicePage(), inchSizes, metadata, metricWrenches, dynamic, normalize(), SearchPage(), LocalProductPage() (+9 more)

### Community 9 - "Flujo propuesto para la carga masiva del catálogo"
Cohesion: 0.11
Nodes (17): 1. Productos y stock desde el ERP, 2. Precios mediante una planilla complementaria, 3. Fotografías mediante carpeta o ZIP, 4. Pantalla de revisión, 5. Confirmación única, Decisión pendiente, Flujo completo, Flujo propuesto para la carga masiva del catálogo (+9 more)

### Community 10 - "Rediseño integral del administrador de Bulonera Agroindustrial"
Cohesion: 0.11
Nodes (18): 1. Concepto general, 2. Nuevo panel principal, 3. Los cuatro flujos de trabajo, 4. Diseño y funcionamiento, 5. Implementación y validación, Actualización manual, Actualizar precios, Actualizar precios y stock (+10 more)

### Community 11 - "catalog-security.test.cjs"
Cohesion: 0.11
Nodes (12): @electric-sql/pglite@^0.5.12, @electric-sql/pglite, assert, images, { PGlite }, { readFileSync }, { test, before, beforeEach, after }, variants (+4 more)

### Community 12 - "ref_node_fs"
Cohesion: 0.12
Nodes (11): assert, { createHmac }, loadCheckout(), { readFileSync }, { stripTypeScriptTypes }, { test }, vm, context (+3 more)

### Community 13 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "product-workspace.test.cjs"
Cohesion: 0.12
Nodes (12): assert, entry, imports, item(), pdf, pdfItems(), prices, { randomUUID } (+4 more)

### Community 15 - "app/page.tsx"
Cohesion: 0.19
Nodes (12): BoltIcon(), dynamic, Home(), metadata, dynamic, sitemap(), ContactForm(), siteOrigin (+4 more)

### Community 16 - "package.json"
Cohesion: 0.18
Nodes (14): devDependencies, fflate@0.8.3, @types/node@latest, @types/react@latest, @types/react-dom@latest, typescript@latest, name, private (+6 more)

### Community 17 - "[slug]/page.tsx"
Cohesion: 0.18
Nodes (10): dynamic, generateMetadata(), loadProduct, ProductPage(), ProductProps, ProductGallery(), compareMeasures(), measureValue() (+2 more)

### Community 18 - "mercadopago-routes.test.cjs"
Cohesion: 0.16
Nodes (10): assert, { createHmac }, { readFileSync }, route(), statusRoute(), { stripTypeScriptTypes }, { test }, vm (+2 more)

### Community 19 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, build, convertir:precios, dev, lint, postinstall, prebuild, predev (+6 more)

### Community 20 - "storefront-catalog.test.cjs"
Cohesion: 0.14
Nodes (7): assert, { availablePrice, comparePrices }, { formatCurrency, toCents }, { readFileSync }, { stripTypeScriptTypes }, { test }, vm

### Community 21 - "Integración de Flexxus ERP con la tienda de Bulonera Agroindustrial"
Cohesion: 0.15
Nodes (13): 1. Qué conviene contratar y comprobar, 2. Alcance y decisiones, 3. Diseño propuesto, 4. Cambios técnicos y operación, 5. Implementación y criterios de salida, Aclaración tras la consulta comercial y alternativas para una web propia, Conexión, Consulta lista para enviar a soporte o al implementador de Flexxus (+5 more)

### Community 22 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, lucide-react@latest, next@16.4.3, pdfjs-dist@6.4.299, react@latest, react-dom@latest, read-excel-file@^9.3.10, @supabase/supabase-js@^2.116.0 (+5 more)

### Community 23 - "mercadopago-db.test.cjs"
Cohesion: 0.17
Nodes (10): assert, confirm(), { createHmac }, integration(), line, { PGlite }, { readFileSync }, { stripTypeScriptTypes } (+2 more)

### Community 24 - "Integración de Correo Argentino PAQ.AR"
Cohesion: 0.17
Nodes (11): 1. Experiencia del cliente, 2. Preparación del catálogo, 3. Integración con PAQ.AR y Mercado Pago, 4. Panel de administración, 5. Pruebas y habilitación, 6. Pendientes, Activación, Calendario de reservas (+3 more)

### Community 25 - "WooCommerce como puente entre Flexxus y Bulonera Agroindustrial"
Cohesion: 0.17
Nodes (12): 1. Decisión recomendada, 2. Qué está comprobado y qué queda por validar, 3. Precios y desembolso, 4. Cómo utilizar WooCommerce sin reemplazar la tienda, 5. Piloto y criterio de compra, Alojamiento para WordPress y WooCommerce, Conectores y soporte, Desarrollo, mantenimiento y retorno (+4 more)

### Community 26 - "next"
Cohesion: 0.26
Nodes (8): nextConfig, next, clean(), escapeHtml(), POST(), ProductThumbnail(), canOptimizeThumbnail(), productImageSources

### Community 27 - "@playwright/test"
Cohesion: 0.18
Nodes (7): @playwright/test@^1.64.1, { defineConfig }, { defineConfig }, port, @playwright/test, cart, { test, expect }

### Community 28 - "pdf-price-table.ts"
Cohesion: 0.27
Nodes (7): parsePdfInventoryPage(), parsePdfPricePage(), PdfInventoryRow, PdfPagePrices, PdfPriceRow, PdfTextItem, readPricePdf()

### Community 29 - "app/layout.tsx"
Cohesion: 0.24
Nodes (5): metadata, montserrat, RootLayout(), AdminAuthRedirect(), CartProvider()

### Community 30 - "create-product-template.mjs"
Cohesion: 0.20
Nodes (6): articles, instructions, lists, outputDir, variants, workbook

### Community 31 - "catalog-backup-format.test.cjs"
Cohesion: 0.22
Nodes (8): archive(), assert, context, { readFileSync }, snapshot(), { stripTypeScriptTypes }, { test }, vm

### Community 32 - "admin-photo-preview.test.cjs"
Cohesion: 0.20
Nodes (7): assert, context, { readFileSync }, source, { stripTypeScriptTypes }, { test }, vm

### Community 33 - "storefront-framing.test.cjs"
Cohesion: 0.25
Nodes (7): assert, context, { readFileSync }, source, { stripTypeScriptTypes }, { test }, vm

### Community 34 - "pdf-a-excel.mjs"
Cohesion: 0.54
Nodes (6): column(), consolidateInventory(), priceCsv(), workbookBytes(), xml(), main()

### Community 36 - "Permisos y respaldos del catálogo"
Cohesion: 0.33
Nodes (5): Activación, Guardado seguro, Permisos y respaldos del catálogo, Qué se guarda y cómo se recupera, Verificación

### Community 38 - "products-ui.spec.cjs"
Cohesion: 0.40
Nodes (4): fixture(), { readFileSync, existsSync }, setup(), { test, expect }

### Community 39 - "Auditoría de la tienda · 14 de diciembre de 2026"
Cohesion: 0.40
Nodes (4): Antes de difundir el enlace, Auditoría de la tienda · 14 de diciembre de 2026, Carrito, contacto y límites de la prueba, Catálogo y navegación

### Community 40 - "Convertir el listado PDF del ERP"
Cohesion: 0.40
Nodes (4): Convertir el listado PDF del ERP, Elegir otra ubicación de salida, Paso a paso de uso habitual, Requisitos y archivos generados

### Community 41 - "Bulk product photos Implementation Plan"
Cohesion: 0.40
Nodes (4): Bulk product photos Implementation Plan, Task 1: Matching and limits, Task 2: Review UI and transactional save, Task 3: Verification and documentation

### Community 42 - "Nosotros photo framing Implementation Plan"
Cohesion: 0.40
Nodes (4): Nosotros photo framing Implementation Plan, Task 1: Framing math, Task 2: Editor and public display, Task 3: Verify and document

### Community 43 - "Catalog price matches Implementation Plan"
Cohesion: 0.40
Nodes (4): Catalog price matches Implementation Plan, Task 1: Regression coverage, Task 2: Implement, Task 3: Verify and document

### Community 44 - "Pendientes para la próxima sesión"
Cohesion: 0.50
Nodes (3): Importación de precios por artículos existentes — implementado el 28/10/2026, Pendientes para la próxima sesión, Precios manuales y foliares en USD — definición del 30/10/2026

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `ProductAdmin`, `createSupabaseBrowserClient`, `mercadopago.ts`, `react`, `product-quick-entry.tsx`, `catalog-backups.ts`, `lucide-react`, `CartDrawer`, `app/page.tsx`, `package.json`, `[slug]/page.tsx`, `dependencies`, `app/layout.tsx`, `[module]/page.tsx`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Should `ProductAdmin` be split into smaller, more focused modules?**
  _Cohesion score 0.05942571785268414 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `ProductAdmin`, `createSupabaseBrowserClient`, `product-quick-entry.tsx`, `catalog-backups.ts`, `lucide-react`, `CartDrawer`, `app/page.tsx`, `package.json`, `[slug]/page.tsx`, `dependencies`, `next`, `app/layout.tsx`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `createSupabaseBrowserClient` be split into smaller, more focused modules?**
  _Cohesion score 0.07562008469449485 - nodes in this community are weakly interconnected._
- **Why does `@supabase/supabase-js` connect `createSupabaseBrowserClient` to `ProductAdmin`, `mercadopago.ts`, `react`, `catalog-backups.ts`, `package.json`, `dependencies`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `mercadopago.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08456659619450317 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.12051282051282051 - nodes in this community are weakly interconnected._