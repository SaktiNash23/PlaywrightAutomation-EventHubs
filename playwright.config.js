// @ts-check
import { defineConfig, devices } from '@playwright/test';


export default defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  expect: {
    timeout: 5 * 1000,
  }, //This the "Global Level Timeout" for all expect assertions in the test. If you want to override this timeout for a specific step, you can pass a timeout value in milliseconds as an option to the expect assertion.
  
  
  use: {
    //Chrome = "chromium"
    //Safari = "webkit"
    //Firefox = "firefox"
    browserName: 'chromium',
    headless: false,
    reporter: 'html', //Generates HTML report for the test execution
    trace: 'retain-on-failure', //Generates trace logs. "on" generates trace logs regardless of Pass or Fail. "retain-on-failure" generates trace logs only on test Fail
    screenshot: 'on', //Captures screenshot for every step
    //actionTimeout: 50 * 1000,
    //navigationTimeout: 15 * 1000,

  },
});