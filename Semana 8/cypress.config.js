import { defineConfig } from "cypress";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

export default defineConfig({
  video: false,
  screenshotsFolder: "evidencias/e2e/screenshots",
  trashAssetsBeforeRuns: true,
  screenshotOnRunFailure: true,
  viewportWidth: 1440,
  viewportHeight: 900,
  defaultCommandTimeout: 10000,
  retries: {
    runMode: 0,
    openMode: 0,
  },
  e2e: {
    baseUrl: "http://127.0.0.1:5173",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: false,
    testIsolation: true,
    setupNodeEvents(on, config) {
      // La pantalla headless debe superar el viewport mayor, incluido el marco del runner.
      on('before:browser:launch', (browser, launchOptions) => {
        if (!browser.isHeadless) return launchOptions;
        if (browser.name === 'firefox') {
          launchOptions.args.push('--width=1920', '--height=1600');
        } else if (browser.name === 'electron') {
          launchOptions.preferences.width = 1920;
          launchOptions.preferences.height = 1600;
        } else if (browser.family === 'chromium') {
          launchOptions.args.push('--window-size=1920,1600', '--force-device-scale-factor=1');
        }
        return launchOptions;
      });
      on('after:run', async (results) => {
        const directory = resolve(config.projectRoot, 'evidencias/e2e');
        await mkdir(directory, { recursive: true });
        await writeFile(resolve(directory, 'results.json'), JSON.stringify({
          browserName: results.browserName, browserVersion: results.browserVersion,
          totalTests: results.totalTests, totalPassed: results.totalPassed,
          totalFailed: results.totalFailed, totalPending: results.totalPending,
          totalSkipped: results.totalSkipped, totalDuration: results.totalDuration,
          runs: results.runs?.map((run) => ({ spec: run.spec.relative, stats: run.stats,
            tests: run.tests?.map((test) => ({ title: test.title, state: test.state, displayError: test.displayError })) }))
        }, null, 2) + '\n');
      });
      return config;
    },
  },
});
