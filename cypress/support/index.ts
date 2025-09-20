import "./commands";
import installLogsCollector from "cypress-terminal-report/src/installLogsCollector";
import "@shelex/cypress-allure-plugin";

// Configure the logs collector to filter out specific log types
installLogsCollector({
  filterLog: (log: any): boolean => {
    // 1) Drop built-in network/fetch noise
    if (['cy:xhr', 'cy:fetch'].includes(log.type)) {
      return false;
    }
    // Normalize to an array for easier checks
    const messages: string[] = Array.isArray(log.message)
      ? log.message.map(String)
      : [String(log.message)];
    // 2) Filter out console warnings we don’t care about
    if (['console.warn', 'cons:warn'].includes(log.type)) {
      // Adobe Client Data Layer duplicate init
      if (messages.some(m => /Client Data Layer v2\.0\.2 has already been imported/.test(m))) {
        return false;
      }
      // jQueryUI compatibility fallback
      if (messages.some(m => /Fallback to JQueryUI Compat activated/.test(m))) {
        return false;
      }
      // Tag-manager “Unsupported tag command” spam
      if (messages.some(m => /Unsupported tag command/.test(m))) {
        return false;
      }
    }
    // 3) Filter out console errors we don’t care about
    if (['console.error', 'cons:error'].includes(log.type)) {
      // PayPal SDK internal unhandled exceptions
      if (messages.some(m => /paypal_js_sdk_v5_unhandled_exception/.test(m))) {
        return false;
      }
      // Axeptio consent queue warnings
      if (messages.some(m => /Could not save Axeptio consent/.test(m))) {
        return false;
      }
      // Coveo “could not connect” errors
      if (messages.some(m => /Client could not connect/.test(m))) {
        return false;
      }
      // Zoid / mutation-observer / generic React‐SDK noise
      if (messages.some(m => /(zoid destroyed all components|unhandled_exception|Disconnected)/.test(m))) {
        return false;
      }
      // Our own “Attempt N to fetch failed” retry messages
      if (messages.some(m => /Attempt \d+ to fetch failed/.test(m))) {
        return false;
      }
    }
    // 4) Everything else is genuine, let it through
    return true;
  },
});

// Handle uncaught exceptions during test execution
Cypress.on("uncaught:exception", (err, runnable) => {
  const name = (err as any).name;
  // Analyze the error message and return false to prevent Cypress from failing the test
  if (
    err.message.includes("sha256.js") ||
    err.message.includes("Script error") ||
    err.message.includes("is not defined") ||
    err.message.includes("Coveo is not defined") ||
    err.message.includes("require is not a function") ||
    err.message.includes("require.config is not a function") ||
    err.message.includes("Cannot read properties of null (reading 'classList')") ||
    err.message.includes("Cannot read properties of undefined (reading 'show')") ||
    err.message.includes("Cannot read properties of undefined (reading 'contexts')") ||
    err.message.includes("Cannot read properties of undefined (reading 'json')") ||
    err.message.includes("Cannot read properties of undefined (reading 'data')") ||
    err.message.includes("Cannot read properties of undefined (reading 'mediaType')") ||
    err.message.includes("Cannot read properties of undefined (reading 'sku')") ||
    err.message.includes("reading 'apply'") ||
    err.message.includes("Unexpected token '<'") ||
    err.message.includes("Unsupported tag command") ||
    err.message.includes("unhandled_exception") ||
    err.message.includes("Failed to execute 'observe' on 'MutationObserver'") ||
    err.message.includes("Failed to fetch") ||
    err.message.includes("zoid destroyed all components") ||
    err.message.includes("[object Object]") ||
    (err.message.includes("POSTFRAME_UNAVAILABLE") || name === 'POSTFRAME_UNAVAILABLE')
  ) {
    // Prevent Cypress from failing the test for these specific errors
    return false;
  }
});


// ─────────────────────────────────────────────────────────────────────────────
// Suppress specific console warnings in the test window
// This is useful for ignoring warnings that are not relevant to the tests
// ─────────────────────────────────────────────────────────────────────────────
Cypress.on("window:before:load", (win) => {
  const origWarn = win.console.warn;
  win.console.warn = (...args) => {
    if (/Unsupported tag command/.test(args[0])) {
      // ignore
    } else {
      origWarn.apply(win.console, args);
    }
  };
});

// ────────────────────────────────────────────────────────────────────────
// Add a beforeEach hook to modify test titles and add tags for reporting
// ────────────────────────────────────────────────────────────────────────

beforeEach(function () {
  // Retrieve environment variables for brand, country, and language
  const brand = Cypress.env("BRAND");
  const country = Cypress.env("COUNTRY");
  const lang = Cypress.env("LANGUAGE");
  const canamType = Cypress.env("CANAM_TYPE");

  // Only include canamType if it is "off-road" or "on-road"
  let canamTypeString =
    canamType === "off-road" || canamType === "on-road"
      ? `(${canamType})`
      : "";

  // Create a suffix to append to the test title
  const suffix = ` [${brand}${canamTypeString}/${country}-${lang}]`;

  // Update the test title to include the suffix if it doesn't already have it
  if (this.currentTest?.title && !this.currentTest.title.endsWith(suffix)) {
    this.currentTest.title += suffix;
  }

  // Update the Allure report with the modified test name and add parameters
  cy.allure()
    .testName(this.currentTest?.title || "Unnamed Test") // Set the test name in Allure
    .parameter("brand", brand) // Add the brand as a parameter
    .parameter("country", country) // Add the country as a parameter
    .parameter("language", lang) // Add the language as a parameter
    .parameter("canamType", canamTypeString); // Add the language as a parameter
});
