const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const vm = require('node:vm');
const path = require('node:path');

function routeGet(api) {
  const context = {
    exports: {},
    URL,
    console,
    require: (name) => name === 'next/server' ? { NextResponse: Response } : api,
  };
  const source = stripTypeScriptTypes(readFileSync(path.join(__dirname, '../src/app/api/sugerencias/route.ts'), 'utf8'))
    .replace(/import \{([^}]+)\} from "([^"]+)";/g, 'const {$1} = require("$2");')
    .replace(/export /g, '');
  vm.runInNewContext(source + '\nexports.GET = GET;', context);
  return context.exports.GET;
}

const origin = 'http://localhost:3000';

function makeSupabase(rows, error = null) {
  return {
    from: () => ({
      select: function () { return this; },
      eq: function () { return this; },
      or: function () { return this; },
      order: function () { return this; },
      limit: async function () { return { data: error ? null : rows, error }; },
    }),
    storage: { from: () => ({ getPublicUrl: (path) => ({ data: { publicUrl: `https://cdn.example.com/${path}` } }) }) },
  };
}

test('devuelve [] si q tiene menos de 2 caracteres', async () => {
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => null });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=a`))).json(), []);
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias`))).json(), []);
});

test('devuelve [] si Supabase no está configurado', async () => {
  const get = routeGet({ hasSupabaseConfig: () => false, createSupabaseBrowserClient: () => null });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json(), []);
});

test('mapea correctamente id, slug, name, price e image externa', async () => {
  const rows = [
    { id: '1', slug: 'bulon-m10', name: 'Bulón M10', price: '1250', product_images: [{ external_url: 'https://cdn.example.com/img.jpg', storage_path: null, position: 0 }] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json();
  assert.equal(data.length, 1);
  assert.deepEqual(data[0], { id: '1', slug: 'bulon-m10', name: 'Bulón M10', price: 1250, image: 'https://cdn.example.com/img.jpg' });
});

test('usa storage path cuando no hay external_url', async () => {
  const rows = [
    { id: '2', slug: 'bulon-m12', name: 'Bulón M12', price: '1890', product_images: [{ external_url: null, storage_path: 'productos/foto.jpg', position: 0 }] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=bulón`))).json();
  assert.equal(data[0].image, 'https://cdn.example.com/productos/foto.jpg');
});

test('usa imagen fallback si no hay imágenes', async () => {
  const rows = [
    { id: '3', slug: 'disco', name: 'Disco de corte', price: '500', product_images: [] },
  ];
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase(rows) });
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=disco`))).json();
  assert.equal(data[0].image, '/imagenes/producto-sin-foto.svg');
});

test('devuelve [] si Supabase retorna error', async () => {
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => makeSupabase([], new Error('DB error')) });
  assert.deepEqual(await (await get(new Request(`${origin}/api/sugerencias?q=test`))).json(), []);
});

test('sanitiza caracteres especiales del query', async () => {
  const rows = [
    { id: '4', slug: 'bulon', name: 'Bulón', price: '500', product_images: [] },
  ];
  const calledWith = [];
  const supabase = {
    from: () => ({
      select: function () { return this; },
      eq: function () { return this; },
      or: function (filter) { calledWith.push(filter); return this; },
      order: function () { return this; },
      limit: async function () { return { data: rows, error: null }; },
    }),
    storage: { from: () => ({ getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
  };
  const get = routeGet({ hasSupabaseConfig: () => true, createSupabaseBrowserClient: () => supabase });
  // q=bu%lón: the % should be stripped/replaced
  const data = await (await get(new Request(`${origin}/api/sugerencias?q=bu%25l%C3%B3n`))).json();
  // The or() filter should not contain a literal %
  assert.ok(calledWith.length > 0, 'or() was called');
  assert.ok(calledWith[0].includes('bu l'), 'el porcentaje del input debe haber sido reemplazado por espacio en el filtro');
  assert.equal(data.length, 1);
});
