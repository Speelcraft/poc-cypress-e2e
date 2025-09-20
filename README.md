# 🚀 BRP E-Commerce Automation - Cypress + TypeScript

End-to-end checkout automation for BRP e-commerce sites covering multiple brands (Ski-Doo, Sea-Doo, Can-Am), countries, and languages.

> **Tech stack:** Cypress, TypeScript, Allure Reports

---

## 📝 Table of Contents

- [📌 Project Overview](#project-overview)
- [⚙️ Prerequisites](#prerequisites)
  - [macOS](#macos)
  - [Windows](#windows)
- [🚦 Getting Started](#getting-started)
  - [Clone & Install](#1-clone--install)
  - [Configure Environment](#2-configure-environment)
  - [Run Tests](#3-run-tests)
  - [Generate & View Reports](#4-generate--view-reports)
- [📊 Parametric Test Matrix](#parametric-test-matrix)
- [🛠️ Available NPM Scripts](#available-npm-scripts)
- [🚧 Troubleshooting](#troubleshooting)
- [🗺️ Roadmap & Next Steps](#roadmap--next-steps)

---

## 📌 Project Overview

This project implements end-to-end (E2E) automated tests using Cypress and TypeScript for BRP's e-commerce platform checkout flows, ensuring functionality across different brands (Ski-Doo, Sea-Doo, Can-Am), countries, and languages.

**Main Objectives:**

- Automate complex checkout scenarios to significantly reduce manual regression test efforts.
- Support multiple brands, countries, and languages via dynamic test configurations.
- Provide robust reporting with detailed Allure reports, screenshots, and step-by-step execution logging.
- Easy scalability for future test cases and integration with CI/CD pipelines.

**Key Features:**

- ✅ **Dynamic Tests:** Run tests parametrically by brand, language, and country.
- ✅ **Comprehensive Reports:** Integrated Allure reporting with screenshots, attachments, and links to Jira/TestRail.
- ✅ **Secure & Reliable Selectors:** Prioritize stable element selection (IDs and robust CSS selectors).
- ✅ **Advanced iframe handling:** Reliable interactions with embedded payment iframes (Braintree).
- ✅ **Future-ready:** Designed for easy integration with BrowserStack, Slack, Jira, and TestRail.

---

## 🛠️ Prerequisites

To get started with running the Cypress automation framework, ensure you have the following software installed on your machine.

### ⚙️ For macOS (Recommended via Homebrew):

1. **Install Homebrew (if not installed):**
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

2. Install Git, Node.js & Chrome:
```bash
brew install git node@18 google-chrome
```

3. Java JDK (required for Allure report generation):
```bash
brew install openjdk@11
```

Ensure Java 11 is set as your default:
```bash
sudo ln -sfn $(brew --prefix openjdk@11)/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-11.jdk
echo 'export PATH="/opt/homebrew/opt/openjdk@11/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

---

### ⚙️ For Windows:

1. Install Node.js and Git:

Download and install from:

- [Node.js 18 LTS](https://nodejs.org/en/download/)
- [Git for Windows](https://git-scm.com/downloads)

Make sure both tools are available in your command prompt:
```bash
git --version
node --version
npm --version
```

2. Install Chrome:

Download and install from the official site:
- [Google Chrome](https://www.google.com/chrome/)

3. Install Java JDK (required for Allure report generation):

Download and install JDK 11:
- [Adoptium Temurin OpenJDK 11](https://adoptium.net/temurin/releases/?version=11)

Ensure Java is correctly installed by running in the command prompt:
```bash
java -version
```

---

## 🚀 Installation & Setup (for both macOS and Windows)

### 1\. Clone the Repository:

```bash
git clone <repository-url>
cd <repository-directory>
```
Replace `<repository-url>` and `<repository-directory>` with the actual repository information.

---

### 2\. Install Dependencies:

Navigate to the project root and run:
```bash
npm install
```

This command installs all necessary dependencies as specified in `package.json`.
Be patient as it may take a few minutes.

---

### 3\. Verify Installation (Optional):

After installation, verify the installed Cypress version by running:
```bash
npx cypress --version
```
You should see output similar to:
```bash
Cypress package version: X.Y.Z
Cypress binary version: X.Y.Z
Electron version: X.Y.Z
Bundled Node version: X.Y.Z
```

---

### 4\. Ensure Correct Folder Structure:

Your folder structure should look similar to:
```pgsql
📁 project-root
├── 📁 cypress
│   ├── 📁 e2e
│   ├── 📁 fixtures
│   └── 📁 support
│       └── 📄 commands.ts
├── 📄 tsconfig.json
├── 📄 cypress.config.ts
├── 📄 package.json
└── 📄 tsconfig.json
```

---

## 🛠 Running the Tests

### 1\. Running Tests in Interactive Mode (Cypress GUI)

To open the Cypress test runner GUI:

```bash
npx cypress open
```
Then, click on the desired test file (`checkout.cy.ts`) to run tests interactively.

---

### 2\. Running Tests via CLI (Headless Mode)

To run all tests:
```bash
npm run test
```
Or directly with Cypress command:
```bash
npx cypress run
```
---

### 3\. Parameterized Test Runs

Your framework supports running tests for specific brands, countries, and languages.

Use environment variables for flexible runs:
```bash
npx ts-node cypress/support/run-all-tests.ts BRAND=sea-doo COUNTRY=us LANGUAGE=en
```

To run multiple brands and locales automatically (as defined in the script):
```bash
npx ts-node cypress/support/run-all-tests.ts
```
This will run tests for all configured brands, countries, and languages.

---

## 📈 Reports (Allure)

### 1\. Generating and Opening Allure Reports

After running your tests, execute the following command to generate and open the Allure report:

```bash
npm run aftertest
```

This command:
- Merges test history.
- Generates the report.
- Opens the report automatically.

---

### 2\. Understanding the Report
The Allure report includes:
- Overview: Summary of test runs, durations, and status.
- Categories: Groups tests by specified categories (e.g., flaky tests, product types).
- Suites & Behaviors: Organizes tests by features and functionality.
- Graphs & Timeline: Visual insights into test performance and trends.
- Attachments: Screenshots and logs attached to each test case for easier debugging.

---

### 3\. Adding Jira and TestRail Links
To link tests to Jira issues and TestRail test cases, use the commands within your test scripts:
```typescript
cy.allure()
  .issue("JIRA-1234", "https://jira.mycorp/JIRA-1234")
  .tms("TC-56", "https://testrail/plan/56");
```

These links will appear directly in the Allure report, making test traceability simple and clear.

## 📊 Parametric Test Execution

### 1. Understanding Parametric Test Matrix

The project is designed to support a wide range of test configurations, including:

- Multiple Brands: (e.g., ski-doo, sea-doo, can-am).
- Multiple Countries: (e.g., US, CA).
- Multiple Languages: (e.g., en, fr).

This allows you to easily run the same test scenario across different configurations without duplicating test code.

---

### 2. How It Works

The parametric test execution is managed by the `run-all-tests.ts` script located in the `cypress/support/` folder.

#### Example: Running All Brands and Countries
```bash
npm run runalltests
```

Example: Running Specific Brand and Country
```bash
npx cross-env BRAND=ski-doo COUNTRY=us npm run cy:run:all
```

Example: Running a Specific Test File
```bash
npx cross-env BRAND=sea-doo COUNTRY=ca LANGUAGE=fr npm run cy:run:all /functionalities/checkout.cy.ts
```

- `BRAND` - The specific brand (ski-doo, sea-doo, can-am).
- `COUNTRY` - The country (us, ca).
- `LANGUAGE` - The language (en, fr).
- `CANAM_TYPE` - Can-am ORD or ONRD (off-road, on-road)
- The path at the end is optional; it specifies a specific test file to run.

---

### 3. Understanding the Run Matrix (run-all-tests.ts)
This script dynamically builds the list of test configurations by iterating over:
- All defined brands.
- All available countries and languages.
- Can-Am types (off-road, on-road).

This ensures that each test can be run in any combination, maximizing coverage.


## 📋 Test Structure and Organization

### 1. Key Files Explained

#### `cypress/e2e/`
- Contains all test scenarios written in TypeScript (`.cy.ts`).
- Each test is designed to be modular and reusable.

#### `cypress/support/commands.ts`
- Custom commands for Cypress, such as:
  - Soft assertions (softAssert)
  - Dynamic product selection (`findAndClickFirstInStockVariant`)
  - Handling specific UI elements (e.g., cookie consent, loaders)

#### `cypress/support/run-all-tests.ts`
- This script automates the test execution across multiple brands, countries, and languages.
- Allows running a single command to test all supported combinations.

#### `cypress/reports/`
- Contains Allure report outputs, including history for consistent reporting.
- Automatically cleans and generates fresh reports after each test run.

#### `cypress.config.ts`
- Main Cypress configuration file.
- Manages settings for base URL, viewport sizes, and integration with plugins (like Allure).

---

### 2. Allure Report Integration

#### Setting Up Allure
- The project is pre-configured with Allure for rich test reports.
- Report data is generated in the `cypress/reports/allure-results` folder.

#### Viewing Reports
- After running the tests, generate and view the report:
```bash
npm run aftertest
```

- This command will:
  - Merge test history.
  - Generate the Allure report.
  - Automatically open it in the browser.

#### Report Features
- Test history with trend analysis.
- Screenshots for failed steps.
- Issue and TMS links for easy traceability.

---

### 3. Understanding the Custom Commands

#### 3.1 Soft Assertions (`softAssert`)
Allows you to make non-blocking assertions, meaning the test will continue even if the assertion fails.

Example Usage:
```typescript
cy.softAssert(() => {
  expect(someValue).to.equal(expectedValue);
});
```

#### 3.2 Dynamic Product Selection (`findAndClickFirstInStockVariant`)
This command intelligently selects the first available product variant (color, size) based on the test configuration.
- It ensures that only in-stock variants are selected.
- It avoids "Notify Me" options which are out of stock.

#### 3.3 Wait for Loader to Disappear (`waitForLoaderToDisappear`)
A robust command that waits for a loading spinner to disappear, ensuring that the page has fully loaded.
```typescript
cy.waitForLoaderToDisappear();
```

---

## 🏃‍♂️ How to Run the Tests

### 1. Running All Tests

To run all tests across all configured brands, countries, and languages:

```bash
npm run test
```

or specifically using the custom runner script:
```bash
npm run cy:run:all
```

This will:
- Clean previous Allure results.
- Run tests across all brand/country/language combinations.
- Prepare the Allure report.

---

### 2. Running Specific Tests
You can filter execution using environment variables:

```bash
npx cross-env BRAND=ski-doo COUNTRY=us LANGUAGE=en npm run cy:run:all
```

Available filters:
- BRAND: ski-doo, sea-doo, can-am
- COUNTRY: ca, us
- LANGUAGE: en, fr
- CANAM_TYPE: off-road, on-road (only for can-am)

Example for can-am on-road in Canada, French:
```bash
npx cross-env BRAND=can-am COUNTRY=ca LANGUAGE=fr CANAM_TYPE=on-road npm run cy:run:all
```

---

### 3. Running a Single Spec
You can directly invoke Cypress for a specific test spec:
```bash
npm run cy:run:all /checkout.cy.ts
```

Optional: run in interactive mode:
```bash
npx cypress open
```
Then select the desired spec in the Cypress UI.

---

### 4. Running After Tests
To generate and open the Allure report after execution:
```bash
npm run aftertest
```
This will:
- Merge previous report history.
- Generate the new Allure report.
- Open the Allure HTML dashboard in your default browser.


```bash
```


```bash
```



# UNDER CONSTRUCTION ...