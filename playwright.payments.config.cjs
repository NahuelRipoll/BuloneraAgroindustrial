const { defineConfig } = require('@playwright/test');
const port = Number(process.env.PAYMENTS_TEST_PORT || 3102);
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: './tests', testMatch: 'payments-ui.spec.cjs', timeout: 30000, workers: 1,
  outputDir: '.next/payments-ui-results',
  use: { baseURL, viewport: { width: 1440, height: 1000 }, launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined } },
  webServer: { command: `npm run start -- --hostname 127.0.0.1 --port ${port}`, url: baseURL + '/compra/resultado', reuseExistingServer: process.env.PLAYWRIGHT_REUSE_SERVER === 'true', timeout: 30000 },
});
