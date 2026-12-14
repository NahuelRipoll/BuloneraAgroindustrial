const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const vm = require('node:vm');

function load(file, names, extra = {}) {
  const source = stripTypeScriptTypes(readFileSync(`src/lib/${file}.ts`, 'utf8'))
    .replace(/^import .*;$/gm, '').replace(/export /g, '');
  return vm.runInNewContext(source + '\n({' + names.join(',') + '})', extra);
}

const { availablePrice, comparePrices } = load('storefront-pricing', ['availablePrice', 'comparePrices']);
const { formatCurrency, toCents } = load('format', ['formatCurrency', 'toCents']);

test('miniaturas optimizadas únicamente para fotos de los orígenes previstos', () => {
  const { canOptimizeThumbnail } = load('product-image-sources', ['canOptimizeThumbnail'], {
    URL, process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://catalogo.example.com' } },
  });
  assert.equal(canOptimizeThumbnail('https://catalogo.example.com/storage/v1/object/public/product-images/test.jpg'), true);
  assert.equal(canOptimizeThumbnail('https://pimdatacdn.bahco.com/media/imagen.png'), true);
  for (const src of ['/imagenes/producto-sin-foto.svg', 'https://catalogo.example.com/foto.png',
    'https://pimdatacdn.bahco.com/media/logo.svg', 'https://otro.example.com/foto.jpg', 'https://']) {
    assert.equal(canOptimizeThumbnail(src), false);
  }
});

test('el precio inicial y la transferencia pertenecen a la misma medida disponible', () => {
  const available = { price: 592.89, transferPrice: 533.60, stock: 5 };
  const cheaper = { price: 334.86, stock: 0 };
  const product = { price: 334.86, stock: 10, variants: [cheaper, { price: 800, stock: 5 }, available] };
  assert.equal(availablePrice(product), available);
  assert.equal(availablePrice({ ...product, variants: [cheaper] }), undefined);
  assert.equal(availablePrice({ price: 500, stock: 0 }), undefined);

  const normal = { price: 400, stock: 1 };
  const empty = { price: 300, stock: 0 };
  for (const desc of [true, false]) {
    const sorted = [empty, product, normal].sort((a, b) => comparePrices(a, b, desc));
    assert.deepEqual(sorted, desc ? [product, normal, empty] : [normal, product, empty]);
  }
});

test('el precio visible por cinco unidades coincide con el total en centavos', () => {
  const ars = value => formatCurrency(value).replace(/\s/g, '');
  assert.equal(ars(592.89), '$592,89');
  assert.equal(ars(533.6), '$533,60');
  assert.equal(ars(toCents(592.89) * 5 / 100), '$2.964,45');
  assert.equal(ars(toCents(533.6) * 5 / 100), '$2.668');
});

test('catálogo y ofertas distinguen una falla de conexión de una tienda vacía', async () => {
  let configured = false;
  let response;
  const query = {
    select() { return this; }, eq() { return this; }, order() { return this; }, limit() { return this; },
    then(resolve, reject) { response instanceof Error ? reject(response) : resolve(response); },
  };
  const { getSupabaseProducts } = load('supabase-products', ['getSupabaseProducts'], {
    hasSupabaseConfig: () => configured,
    createSupabaseBrowserClient: () => ({ from: () => query }),
    console: { error() {} }, process: { env: { NODE_ENV: 'production' } },
  });
  for (const featured of [false, true]) {
    configured = false;
    assert.equal(await getSupabaseProducts(featured), null);
    configured = true;
    response = { data: null, error: { message: 'Sin conexión' } };
    assert.equal(await getSupabaseProducts(featured), null);
    response = new Error('Tiempo agotado');
    assert.equal(await getSupabaseProducts(featured), null);
    response = { data: [], error: null };
    assert.equal((await getSupabaseProducts(featured)).length, 0);
  }
});
