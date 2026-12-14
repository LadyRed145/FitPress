const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

// Invalida transformaciones antiguas cuando cambia el adaptador de Vite.
const babelHash = createHash('sha256')
  .update(readFileSync(join(__dirname, 'babel-jest.config.cjs')))
  .digest('hex').slice(0, 16);

module.exports = {
  cacheDirectory: join(tmpdir(), `fitpress-jest-${babelHash}`),
  testEnvironment: "<rootDir>/tests/support/jest/environment.cjs",
  testEnvironmentOptions: {
    url: "http://localhost/",
    customExportConditions: ["node", "node-addons"]
  },
  transformIgnorePatterns: [
    "/node_modules/(?!msw/|@mswjs/|@bundled-es-modules/|@open-draft/|until-async/|rettime/|is-node-process/|strict-event-emitter/|outvariant/)"
  ],
  setupFiles: ["<rootDir>/tests/support/jest/polyfills.js"],
  setupFilesAfterEnv: ["<rootDir>/tests/support/jest/setup.js"],
  testMatch: ["<rootDir>/tests/{unit,components,integration,flows}/**/*.test.[jt]s?(x)"],
  transform: {
    "^.+\\.[cm]?[jt]sx?$": ["babel-jest", {
      configFile: require("path").resolve(__dirname, "babel-jest.config.cjs")
    }]
  },
  moduleNameMapper: {
    "\\.css$": "<rootDir>/tests/support/jest/styleMock.cjs"
  },
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: ["src/**/*.{js,jsx}", "shared/**/*.js"],
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 90,
      functions: 95,
      lines: 95
    }
  },
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "json-summary"]
};
