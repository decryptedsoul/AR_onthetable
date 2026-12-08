import {defineConfig, devices} from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {baseURL: 'http://127.0.0.1:5173', channel: 'chromium', trace: 'retain-on-failure'},
  projects: [
    {name: 'phone', use: {...devices['iPhone 13'], defaultBrowserType: 'chromium'}},
    {name: 'tablet', use: {...devices['iPad Mini'], defaultBrowserType: 'chromium'}},
    {name: 'desktop', use: {...devices['Desktop Chrome']}},
  ],
  webServer: [
    {
      command: `"${process.env.BACKEND_PYTHON || 'python'}" -m tests.serve_e2e`,
      cwd: '../backend', url: 'http://127.0.0.1:8011/api/ready',
      timeout: 60000, reuseExistingServer: false,
    },
    {
      command: 'npm run dev', url: 'http://127.0.0.1:5173',
      env: {API_PROXY_TARGET: 'http://127.0.0.1:8011', VITE_SUPABASE_URL: 'https://auth-fixture.example', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture'},
      reuseExistingServer: false,
    },
  ],
});
