import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e', timeout: 90_000, fullyParallel: true, workers: 4, reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:5310', locale: 'th-TH' },
  webServer: { command: 'npx vite --port 5310 --strictPort --host 127.0.0.1', url: 'http://127.0.0.1:5310', reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 810 } }, testMatch: /desktop/ },
    // the film needs a browser with its own video decoder: the installed Chrome
    { name: 'film', use: { channel: 'chrome', viewport: { width: 1440, height: 810 } }, testMatch: /film\.chrome/ },
    { name: 'phone', use: { ...devices['iPhone 14 landscape'] }, testMatch: /phone/ },
    { name: 'android', use: { ...devices['Pixel 7 landscape'] }, testMatch: /android/ },
  ],
});
