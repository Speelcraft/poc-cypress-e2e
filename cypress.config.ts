import { defineConfig } from "cypress";
import installLogsPrinter from "cypress-terminal-report/src/installLogsPrinter";
import path from "path";
import fs from 'fs';
import { readFileSync, existsSync } from "fs";

// Define the structure of the environment file
interface EnvFile {
    credentials?: { user: string; password: string };
    environment?: string;
}

// ──────────────────────────────────────────────────────────────────────────────
// Load environment variables from a local file (cypress.env.json)
// ──────────────────────────────────────────────────────────────────────────────
const envFilePath = path.resolve(__dirname, "cypress.env.json");
const envFile: EnvFile = existsSync(envFilePath)
    ? JSON.parse(readFileSync(envFilePath, "utf8"))
    : {};

// Extract credentials and environment from the local file or set defaults
const credentials = envFile.credentials || { user: "", password: "" };
const environment = envFile.environment || "brpstg3";

// ──────────────────────────────────────────────────────────────────────────────
// Load environment variables from the CLI or use defaults
// ──────────────────────────────────────────────────────────────────────────────
const BRAND = process.env.BRAND || "all"; // Brand name (e.g., ski-doo, can-am)
const COUNTRY = process.env.COUNTRY || "all"; // Country code (e.g., ca, us)
const LANGUAGE = process.env.LANGUAGE || "all"; // Language code (e.g., en, fr)
const CANAM_TYPE = process.env.CANAM_TYPE || "all"; // Specific type for Can-Am brand

// ──────────────────────────────────────────────────────────────────────────────
// Build the base URL dynamically based on environment variables
// ──────────────────────────────────────────────────────────────────────────────
function buildBaseUrl(): string {
    let extra = "";
    // Add an extra path segment for Can-Am types if specified
    if (BRAND.toLowerCase().startsWith("can-am") && CANAM_TYPE !== "all") {
        extra = `${CANAM_TYPE}/`;
    }
    // Construct the base URL (e.g., https://brpstg3-ski-doo-shop.brp.com/ca/en/)
    return `https://${environment}-${BRAND}-shop.brp.com/${extra}${COUNTRY}/${LANGUAGE}/`;
}

// ──────────────────────────────────────────────────────────────────────────────
// Cypress Configuration
// ──────────────────────────────────────────────────────────────────────────────
export default defineConfig({
    e2e: {
        // Set scroll behavior for element interactions
        // This can be set to "top", "bottom", "nearest", or "center"
        scrollBehavior: "nearest",
        // Set the default viewport size for tests
        viewportWidth: 1920,
        viewportHeight: 1080,
        // Use the dynamically built base URL
        baseUrl: buildBaseUrl(),
        // Define the pattern for locating test files
        specPattern: "cypress/e2e/**/*.cy.ts",
        // Specify the support file for custom commands and configurations
        supportFile: "cypress/support/index.ts",
        // Disable Chrome web security to allow cross-origin requests
        chromeWebSecurity: false,
        // Set default timeouts for commands and page loads
        defaultCommandTimeout: 30000,
        pageLoadTimeout: 150000,
        // Disable retries for failed tests
        retries: 0,

        // ──────────────────────────────────────────────────────────────────────
        // Video and Screenshot Configuration
        // ──────────────────────────────────────────────────────────────────────
        video: true, // Enable video recording for test runs
        videosFolder: "cypress/videos", // Folder to store video recordings
        screenshotsFolder: "cypress/screenshots", // Folder to store screenshots

        // ──────────────────────────────────────────────────────────────────────
        // Plugins and Tasks Configuration
        // ──────────────────────────────────────────────────────────────────────
        setupNodeEvents(on, config) {
            // Register tasks for the Cypress Terminal Report plugin
            installLogsPrinter(on, { printLogsToConsole: "always" });

            // Enable Allure reporting and configure its settings
            config.env.allure = true; // Enable the Allure plugin
            config.env.allureResultsPath = "cypress/reports/allure-results"; // Path for Allure results
            config.env.allureCleanResults = false; // Do not clean results between test runs
            require('@shelex/cypress-allure-plugin/writer')(on, config);

            // Return the updated configuration
            return config;
        },

        // ──────────────────────────────────────────────────────────────────────
        // Environment Variables for Tests
        // ──────────────────────────────────────────────────────────────────────
        env: {
            BRAND, // Pass the brand name to the tests
            COUNTRY, // Pass the country code to the tests
            LANGUAGE, // Pass the language code to the tests
            CANAM_TYPE, // Pass the Can-Am type to the tests
            credentials // Pass the credentials to the tests
        }
    }
});
