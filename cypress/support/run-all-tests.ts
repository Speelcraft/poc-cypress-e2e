#!/usr/bin/env ts-node
// cypress/support/run-all-tests.ts

import { spawnSync } from 'child_process';
import { rmSync, readdirSync, existsSync } from "fs";
import path from 'path';

// ── Selectively clean old Allure results but keep your static files ──
// We no longer delete the entire folder, only the test result files.
const resultsDir = path.resolve(__dirname, '../reports/allure-results');
if (existsSync(resultsDir)) {
  // files/folders to preserve across runs:
  const keep = new Set(['categories.json', 'executor.json', 'history', 'allure-meta', 'environment.properties']);
  for (const name of readdirSync(resultsDir)) {
    if (!keep.has(name)) {
      rmSync(path.join(resultsDir, name), { recursive: true, force: true });
    }
  }
}



// Define the structure for the test matrix
interface MatrixEntry {
  brand: string; // Brand name (e.g., ski-doo, sea-doo, can-am)
  types: string[]; // Specific types for the brand (e.g., off-road, on-road)
}

// Define the test matrix with brands and their respective types
const matrix: MatrixEntry[] = [
  { brand: 'ski-doo', types: [''] },
  { brand: 'sea-doo', types: [''] },
  { brand: 'can-am', types: ['off-road', 'on-road'] },
];

// Define the available languages for each country
const languagesByCountry: Record<string, string[]> = {
  ca: ['en', 'fr'], // Canada supports English and French
  us: ['en'], // United States supports English only
};

// Extract the list of countries from the language configuration
const countries = Object.keys(languagesByCountry);

// ────────────────────────────────────────────────────────────
// Extract filters from CLI environment variables
// These variables can be empty or set to "all" to include everything
const { BRAND, COUNTRY, LANGUAGE, CANAM_TYPE } = process.env;
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// Process CLI arguments to extract the spec file and additional flags
// ────────────────────────────────────────────────────────────
const rawArgs = process.argv.slice(2); // Get arguments passed to the script
let cliSpec: string | undefined; // Holds the spec file if provided
const extraArgs: string[] = []; // Holds additional flags

if (rawArgs.length && !rawArgs[0].startsWith('--')) {
  // If the first argument is not a flag, treat it as the spec file
  cliSpec = rawArgs[0];
  extraArgs.push(...rawArgs.slice(1)); // Add the remaining arguments as flags
} else {
  // If no spec file is provided, treat all arguments as flags
  extraArgs.push(...rawArgs);
}

// Define the spec pattern to locate test files
const specPattern = cliSpec
  ? path.posix.join('cypress', 'e2e', cliSpec) // Use the provided spec file
  : path.posix.join('cypress', 'e2e', '*.cy.ts'); // Default to all test files

console.log(`\n📋 Using spec pattern: ${specPattern}\n`);

// ────────────────────────────────────────────────────────────
// Main loop to iterate through the test matrix and run tests
// ────────────────────────────────────────────────────────────
for (const { brand, types } of matrix) {
  // Skip brands that do not match the filter
  if (BRAND && BRAND !== 'all' && brand !== BRAND) continue;

  for (const canamType of types) {
    // Skip Can-Am types that do not match the filter
    if (CANAM_TYPE && CANAM_TYPE !== 'all' && canamType !== CANAM_TYPE) continue;

    for (const country of countries) {
      // Skip countries that do not match the filter
      if (COUNTRY && COUNTRY !== 'all' && country !== COUNTRY) continue;

      for (const language of languagesByCountry[country]) {
        // Skip languages that do not match the filter
        if (LANGUAGE && LANGUAGE !== 'all' && language !== LANGUAGE) continue;

        console.log(`👉 Running tests for ${brand}${canamType ? ` (${canamType})` : ''} / ${country}-${language}`);

        // Prepare environment variables for Cypress and the base URL
        const env = {
          ...process.env,
          BRAND: brand,
          COUNTRY: country,
          LANGUAGE: language,
          ...(canamType ? { CANAM_TYPE: canamType } : {}),
        };

        // Execute Cypress tests with the specified environment and arguments
        const res = spawnSync(
          'npx',
          [
            'cypress', 'run',
            '--env',
            [
              `brand=${brand}`,
              `country=${country}`,
              `language=${language}`,
              ...(canamType ? [`canamType=${canamType}`] : []),
            ].join(','),
            '--spec', specPattern,
            ...extraArgs, // Additional flags (e.g., --headless, --browser chrome)
          ],
          { stdio: 'inherit', shell: true, env }
        );

        // Handle errors during the Cypress execution
        if (res.error) {
          console.error("❌ Error while running Cypress:", res.error);
          process.exit(res.status || 1);
        }
      }
    }
  }
}
