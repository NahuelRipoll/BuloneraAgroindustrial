const { test, expect } = require('@playwright/test');

test('transferencia móvil reserva productos y coordina el envío una vez pagados', async ({ page }, testInfo) => {
  test.skip(process.env.NEXT_PUBLIC_TRANSFERS_ENABLED !== 'true');
  await page.setViewportSize({width:375,height:667});
  await setup(page, route => route.abort());
  const calls = [];
  await page.route('**/api/checkout/transfer', route => {
    if (route.request().method() === 'GET') return route.fulfill({json:{enabled:true}});
    const body = route.request().postDataJSON();
    calls.push(body);
    return route.fulfill({json:body.token ? {payment:'paid'} : {id:order,order_number:10001,token,total:180,expires:new Date(Date.now()+86400000).toISOString(),account:'alias.prueba'}});
  });
  await page.goto('/tienda');
  await page.getByRole('button',{name:/Carrito/}).first().click();
  await page.getByLabel('Forma de entrega').selectOption('shipping');
  await page.getByLabel('Nombre y apellido').fill('Cliente Test');
  await page.getByLabel('WhatsApp con código').fill('2634564130');
  await page.getByRole('radio',{name:/Transferencia/}).check();
  await expect(page.locator('.cart-buy')).toHaveCount(1);
  await expect(page.locator('.cart-buy')).toHaveText('Comprar por transferencia');
  expect(await page.locator('.cart-scroll').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('carrito.png')});
  await page.getByText('Comprar por transferencia').click();
  await expect(page.getByText('alias.prueba')).toBeVisible();
  const pendingLink = page.getByRole('link',{name:'Enviar comprobante por WhatsApp'});
  const pendingText = new URL(await pendingLink.getAttribute('href')).searchParams.get('text');
  expect(pendingText).toContain('comprobante');
  expect(pendingText).toContain('Pedido #10001');
  expect(pendingText).toContain('*Método de pago:* Transferencia bancaria');
  expect(pendingText).not.toMatch(/Ya pagué|alias.prueba/);
  await expect(page.getByText(/Reserva de 24 horas hábiles. Vence el/)).toBeVisible();
  expect(calls[0].total).toBe(180);
  expect(calls[0].contact.mode).toBe('shipping');
  await page.getByText('Consultar estado del pedido').click();
  const link = page.getByText('Coordinar envío por WhatsApp');
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('target','_blank');
  expect(decodeURIComponent(await link.getAttribute('href'))).toContain('Pedido #10001');
  expect(decodeURIComponent(await link.getAttribute('href'))).toContain('2 × Producto de prueba');
  expect(await link.getAttribute('href')).not.toContain(token);
});

const order = '11111111-1111-4111-8111-111111111111';
const token = '22222222-2222-4222-8222-222222222222';
const result = `/compra/resultado?order=${order}&token=${token}&payment_id=123`;

for (const action of ['cancel','resume']) {
  test('compra abandonada permite '+action+' sin crear otro pedido',async ({page})=>{
    let cancelled=false;
    const {requests}=await setup(page,(route)=>{
      const body=route.request().postDataJSON();
      if(body.action==='cancel') cancelled=true;
      return route.fulfill({json:body.action==='resume' ? {url:'https://www.mercadopago.com.ar/checkout/saved'} :
        {status:cancelled?'cancelled':'pending',live:true,total:200,mode:'pickup',lines:[[order,2]],expires:Date.now()+600000}});
    });
    await page.route('https://www.mercadopago.com.ar/**',r=>r.fulfill({body:'Retomado'}));
    await page.goto(result.replace('payment_id=123','payment_id=null'));
    await expect(page.getByText(/Reserva por/)).toBeVisible();
    if(action==='cancel'){
      page.once('dialog',dialog=>dialog.accept());
      await page.getByText('Cancelar compra y liberar reserva').click();
      await expect(page.getByRole('status').filter({hasText:'Compra cancelada'})).toBeVisible();
      await expect(page.getByText(/Retomar pago/)).toHaveCount(0);
    } else {
      await page.getByText(/Retomar pago/).click();
      await expect(page).toHaveURL('https://www.mercadopago.com.ar/checkout/saved');
    }
    expect(requests[1]).toEqual({order,token,action});
  });
}

for (const [mode,delivery] of [['pickup','retiro'],['shipping','envío']]) {
  test('WhatsApp con pago confirmado para '+delivery,async ({page})=>{
    await page.setViewportSize({width:375,height:667});
    await setup(page, route=>route.fulfill({json:{status:'paid',live:true,order_number:10002,...(mode==='pickup'?{method:'Visa Crédito •••• 4553',installments:3}:{}),mode,total:106640,products:['2 × Bulón & tuerca (A#12)']}}));
    await page.goto(result);
    const link = page.getByRole('link',{name:'Coordinar '+delivery+' por WhatsApp'});
    await expect(link).toBeVisible();
    const url = new URL(await link.getAttribute('href'));
    expect(url.origin+url.pathname).toBe('https://wa.me/5492634564130');
    const text = url.searchParams.get('text');
    for (const part of ['Pedido #10002',mode==='pickup'?'Visa Crédito •••• 4553':'Mercado Pago',delivery,'106.640','2 × Bulón & tuerca (A#12)']) expect(text).toContain(part);
    expect(text).not.toContain(token);
    expect(text).not.toContain(order);
    expect(text.includes('*Cuotas:* 3')).toBe(mode==='pickup');
    await expect(page.getByText('Pedido #10002')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}

test('un pago pendiente no ofrece coordinar como pagado',async ({page})=>{
  await setup(page, route=>route.fulfill({json:{status:'pending',live:true,mode:'pickup',total:200}}));
  await page.goto(result+'&status=approved');
  await expect(page.getByRole('status')).toContainText('esperando');
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
});
const cart = [{ product: { id: order, name: 'Producto de prueba', sku: '00123', price: 100, transferPrice: 90, stock: 5, image: '/imagenes/producto-sin-foto.svg', specs: {} }, quantity: 2 }];

async function setup(page, respond) {
  const requests = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(cart => { if (!localStorage.getItem('bulonera-cart')) localStorage.setItem('bulonera-cart', JSON.stringify(cart)); }, cart);
  await page.route('**/api/checkout/status', async route => {
    requests.push(route.request().postDataJSON());
    await respond(route, requests.length);
  });
  return { requests, errors };
}

for (const [status, message] of [
  ['paid', 'Pago de prueba confirmado. Tu pedido quedó registrado.'],
  ['pending', 'Tu pago todavía está pendiente de confirmación.'],
  ['in_process', 'Tu pago todavía está pendiente de confirmación.'],
  ['rejected', 'El pago no se completó.'],
  ['cancelled', 'El pago no se completó.'],
]) {
  test(`resultado ${status}: muestra el estado del servidor y conserva el carrito`, async ({ page }) => {
    const { requests, errors } = await setup(page, route => route.fulfill({ json: { status, total: 200 } }));
    await page.goto(result + '&status=approved');
    await expect(page.getByRole('status')).toContainText(message);
    expect(requests).toEqual([{ order, token, paymentId: '123' }]);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bulonera-cart')))).toEqual(cart);
    await page.reload();
    await expect(page.getByRole('status')).toContainText(message);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bulonera-cart')))).toEqual(cart);
    expect(errors).toEqual([]);
  });
}

test('pendiente pasa a aprobado al consultar otra vez sin depender del status de la URL', async ({ page }) => {
  const { requests, errors } = await setup(page, (route, count) => route.fulfill({ json: { status: count === 1 ? 'pending' : 'paid', total: 200 } }));
  await page.goto(result + '&status=approved');
  await expect(page.getByRole('status')).toContainText('pendiente');
  await page.getByRole('button', { name: 'Consultar estado' }).click();
  await expect(page.getByRole('status')).toContainText('Pago de prueba confirmado');
  expect(requests).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('sin datos no consulta y un retorno sin payment_id conserva el pedido pendiente', async ({ page }) => {
  const { requests } = await setup(page, route => route.fulfill({ json: { status: 'pending', total: 200 } }));
  await page.goto('/compra/resultado');
  await expect(page.getByRole('status')).toContainText('Faltan los datos del pedido');
  expect(requests).toHaveLength(0);
  await page.goto(`/compra/resultado?order=${order}&token=${token}`);
  await expect(page.getByRole('status')).toContainText('pendiente');
  expect(requests[0]).toEqual({ order, token });
});

test('un error de API no muestra aprobación y permite recuperar la consulta', async ({ page }) => {
  const { errors } = await setup(page, (route, count) => count === 1 ? route.fulfill({ status: 503, json: { error: 'No pudimos verificar el pago.' } }) : route.fulfill({ json: { status: 'paid', total: 200 } }));
  await page.goto(result);
  await expect(page.getByRole('status')).toHaveText('No pudimos verificar el pago.');
  await page.getByRole('button', { name: 'Consultar estado' }).click();
  await expect(page.getByRole('status')).toContainText('Pago de prueba confirmado');
  expect(errors).toEqual([]);
});

test('respuesta vacía o no JSON muestra un aviso comprensible', async ({ page }) => {
  await setup(page, route => route.fulfill({ status: 403, body: '' }));
  await page.goto(result);
  await expect(page.getByRole('status')).toHaveText('No pudimos verificar el pedido.');
});

test('carrito usa total sin transferencia y conserva productos cuando falla el checkout', async ({ page }) => {
  const { errors } = await setup(page, route => route.fulfill({ json: { status: 'pending' } }));
  await page.route('**/api/checkout/transfer', route => route.fulfill({json:{enabled:true}}));
  const calls = [];
  await page.route('**/api/checkout', async route => { calls.push(route.request().postDataJSON()); await route.fulfill({ status: 409, json: { error: 'Un producto cambió o no tiene stock.' } }); });
  await page.goto('/tienda');
  await page.getByRole('button', { name: /Carrito/ }).click();
  const drawer = page.getByRole('complementary', { name: 'Carrito', exact: true });
  await expect(drawer.getByRole('radio',{name:/Mercado Pago/})).toBeChecked();
  await expect(drawer.locator('.cart-foot')).toContainText(/200/);
  if (process.env.NEXT_PUBLIC_TRANSFERS_ENABLED === 'true') await expect(drawer.locator('.cart-foot')).toContainText(/180/);
  await page.getByRole('button', { name: 'Ir a Mercado Pago (prueba)' }).click();
  await expect(drawer.getByRole('alert')).toHaveText('Un producto cambió o no tiene stock.');
  await expect(page.getByRole('button', { name: 'Ir a Mercado Pago (prueba)' })).toBeEnabled();
  expect(calls[0]).toEqual({ items: [{ id: order, sku: '00123', quantity: 2 }] });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bulonera-cart')))).toEqual(cart);
  expect(errors).toEqual([]);
});

test('carrito muestra un mensaje claro si el checkout responde sin JSON', async ({ page }) => {
  await setup(page, route => route.fulfill({ json: { status: 'pending' } }));
  await page.route('**/api/checkout', route => route.fulfill({ status: 503, body: '' }));
  await page.goto('/tienda');
  await page.getByRole('button', { name: /Carrito/ }).click();
  await page.getByRole('button', { name: 'Ir a Mercado Pago (prueba)' }).click();
  await expect(page.getByRole('complementary', { name: 'Carrito', exact: true }).getByRole('alert')).toHaveText('No pudimos iniciar el pago.');
  await expect(page.getByRole('button', { name: 'Ir a Mercado Pago (prueba)' })).toBeEnabled();
});

test('el botón evita pedidos repetidos y abre solamente el checkout externo devuelto', async ({ page }) => {
  await setup(page, route => route.fulfill({ json: { status: 'pending' } }));
  let calls = 0, release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/api/checkout', async route => { calls++; await pending; await route.fulfill({ json: { url: 'https://www.mercadopago.com.ar/checkout/test' } }); });
  await page.route('https://www.mercadopago.com.ar/**', route => route.fulfill({ contentType: 'text/html', body: '<h1>Checkout externo simulado</h1>' }));
  await page.goto('/tienda');
  await page.getByRole('button', { name: /Carrito/ }).click();
  await page.getByRole('button', { name: 'Ir a Mercado Pago (prueba)' }).click();
  await expect(page.getByRole('button', { name: 'Redirigiendo a Mercado Pago…' })).toBeDisabled();
  expect(calls).toBe(1);
  release();
  await expect(page).toHaveURL('https://www.mercadopago.com.ar/checkout/test');
});
