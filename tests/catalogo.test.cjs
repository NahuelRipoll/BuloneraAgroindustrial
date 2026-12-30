const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const path = require('node:path');
const vm = require('node:vm');

function routeGet(api) {
  const context = {
    exports: {},
    URL,
    console,
    require: (name) => name === 'next/server' ? { NextResponse: Response } : api,
  };
  const source = stripTypeScriptTypes(readFileSync(path.join(__dirname, '../src/app/api/catalogo/route.ts'), 'utf8'))
    .replace(/import \{([^}]+)\} from "([^"]+)";/g, 'const {$1} = require("$2");')
    .replace(/export /g, '');
  vm.runInNewContext(source + '\nexports.GET = GET;', context);
  return context.exports.GET;
}

function makeSupabase(rows, error = null) {
  return {
    from: () => ({
      select: function () { return this; },
      eq: function () { return this; },
      order: async function () { return { data: error ? null : rows, error }; },
    }),
    storage: { from: () => ({ getPublicUrl: (p) => ({ data: { publicUrl: `https://cdn.example.com/${p}` } }) }) },
  };
}

test('devuelve [] si Supabase no está configurado', async () => {
  const get = routeGet({ hasSupabaseConfig: () => false, createSupabaseBrowserClient: () => null });
  assert.deepEqual(await (await get(new Request('http://localhost/api/catalogo'))).json(), []);
});

test('mapea correctamente id, slug, name, sku, brand, price e image', async () => {
  const rows = [
    { id: '1', slug: 'bulon-m10', name: 'Bulón M10', sku: 'BUL-M10', brand: 'DIN', price: '1250', product_images: [{ external_url: 'https://cdn.example.com/img.jpg', storage_path: null, position: 0 }] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request('http://localhost/api/catalogo'))).json();
  assert.equal(data.length, 1);
  assert.deepEqual(data[0], { id: '1', slug: 'bulon-m10', name: 'Bulón M10', sku: 'BUL-M10', brand: 'DIN', price: 1250, image: 'https://cdn.example.com/img.jpg' });
});

test('usa imagen fallback si no hay imágenes', async () => {
  const rows = [{ id: '2', slug: 'disco', name: 'Disco', sku: 'D1', brand: 'X', price: '500', product_images: [] }];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request('http://localhost/api/catalogo'))).json();
  assert.equal(data[0].image, '/imagenes/producto-sin-foto.svg');
});

test('devuelve [] si Supabase retorna error', async () => {
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase([], new Error('DB')) });
  assert.deepEqual(await (await get(new Request('http://localhost/api/catalogo'))).json(), []);
});

test('incluye Cache-Control en la respuesta exitosa', async () => {
  const rows = [{ id: '1', slug: 's', name: 'N', sku: 'S', brand: 'B', price: '100', product_images: [] }];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const res = await get(new Request('http://localhost/api/catalogo'));
  assert.ok(res.headers.get('cache-control')?.includes('s-maxage'));
});
