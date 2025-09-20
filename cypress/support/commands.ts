import { HomePage } from "../pageObjects/HomePage";
import { CheckoutPage } from "../pageObjects/CheckoutPage";
import { ProductListingPage } from "../pageObjects/ProductListingPage";
import { MiniCartPage } from "../pageObjects/MiniCart";
import { ProductQuickView } from "cypress/pageObjects/ProductQuickView";
import { CookiesWidget } from "../pageObjects/CookiesWidget";
import { NewsletterPopup } from "cypress/pageObjects/NewsletterPopup";
import { ProductDetailPage } from "cypress/pageObjects/ProductDetailPage";

// ──────────────────────────────────────────────────────────────────────────────
// Environment Variables & Constants
// ──────────────────────────────────────────────────────────────────────────────

// Retrieve credentials from Cypress environment variables or process.env
const creds = Cypress.env("credentials") as { user: string; password: string };

// Retrieve the base URL from Cypress configuration
const baseUrl = Cypress.config("baseUrl") as string;

// Retrieve and normalize country and language environment variables
const countryEnv = (Cypress.env("country") || "").toLowerCase().trim();
const langEnv = (Cypress.env("language") || "").toLowerCase().trim();

// ──────────────────────────────────────────────────────────────────────────────
// Custom Commands
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Capture a screenshot and attach it to the Allure report.
 * @param name The name of the screenshot file (default is "screenshot").
 */
Cypress.Commands.add("allureScreenshot", (name = "screenshot") => {
    cy.screenshot(name, { capture: "viewport" }).then(() => {
        const specName = Cypress.spec.name.replace(/.*[\\/]/, ""); // Extract the spec file name
        const path = `cypress/screenshots/${specName}/${name}.png`;

        // Attach the screenshot to the Allure report
        (Cypress as any).Allure.reporter
            .getInterface()
            .fileAttachment(name, path, "image/png");
    });
});

/**
 * Soft assert a function without failing the test.
 * @param fn The function to be executed.
 */
Cypress.Commands.add('softAssert', (fn: () => void) => {
    return cy.wrap(null).then(() => {
        // Execute the function and catch any errors
        try {
            fn()
        } catch (err: any) {
            Cypress.log({ name: 'softAssert', message: err.message })
        }
    })
})

/**
 * Visit the base URL with HTTP Basic Authentication using credentials.
 * @returns A Cypress Chainable object for the AUT window.
 */
Cypress.Commands.add("visitWithCred", (): Cypress.Chainable<Cypress.AUTWindow> => {
    cy.log("Visiting the base URL with credentials: ", baseUrl);
    return cy.visit(baseUrl, {
        auth: {
            username: creds.user,
            password: creds.password,
        },
        failOnStatusCode: false,
    });
}
);

/**
 * Load customer data from a fixture file and merge it based on country and language.
 * @returns A merged object containing customer data.
 */
Cypress.Commands.add("getCustomerData", (): Cypress.Chainable<any> => {
    return cy.fixture("customers").then((customers) => {
        // Determine the country key based on the environment variable
        let countryKey: string;
        if (countryEnv === "ca") {
            countryKey = "canada";
        } else if (countryEnv === "us") {
            countryKey = "united_states";
        } else {
            countryKey = countryEnv;
        }

        // Determine the language key; fallback to "default" if not specified
        const langKey = langEnv !== "" ? langEnv : "default";

        // Retrieve default and language-specific data
        const defaultData = customers[countryKey]["default"];
        const langData = customers[countryKey][langKey] || {};

        // Helper function to merge individual fields
        function mergeField(defaultVal: any, specificVal: any): any {
            if (specificVal === undefined || specificVal === null) {
                return defaultVal;
            }
            if (typeof specificVal === "string" && specificVal.trim() === "") {
                return defaultVal;
            }
            return specificVal;
        }

        // Helper function to merge two objects field by field
        function mergeObjects(defaultObj: any, specificObj: any): any {
            const result = { ...defaultObj };
            for (const key in specificObj) {
                result[key] = mergeField(result[key], specificObj[key]);
            }
            return result;
        }

        // Merge shipping information
        const mergedShipping: { [key: string]: any } = {};
        for (const key in defaultData.shipping_information) {
            mergedShipping[key] = mergeField(
                defaultData.shipping_information[key],
                langData.shipping_information
                    ? langData.shipping_information[key]
                    : undefined
            );
        }

        // Merge credit card information
        const mergedCreditCard: { [key: string]: any } = {};
        for (const key in defaultData.credit_card) {
            mergedCreditCard[key] = mergeField(
                defaultData.credit_card[key],
                langData.credit_card ? langData.credit_card[key] : undefined
            );
        }

        // Merge product links based on the brand key
        const brandEnv = (Cypress.env("BRAND") || "").toLowerCase();
        const canamType = (Cypress.env("CANAM_TYPE") || "").toLowerCase();

        // Grab the raw default/lang data for this brand
        const rawDefaultLinks = defaultData[brandEnv] || {};
        const rawLangLinks = langData[brandEnv] || {};

        // If it’s can-am, drill into off-road vs on-road
        const defaultProductLinks = brandEnv === "can-am" && rawDefaultLinks[canamType]
            ? rawDefaultLinks[canamType]
            : rawDefaultLinks;

        const langProductLinks = brandEnv === "can-am" && rawLangLinks[canamType]
            ? rawLangLinks[canamType]
            : rawLangLinks;

        // Now merge into a flat { simple_product, configurable_product } object
        const mergedProductLinks = mergeObjects(defaultProductLinks, langProductLinks);

        const mergedData = {
            shipping_information: mergedShipping,
            credit_card: mergedCreditCard,
            product_links: mergedProductLinks
        };

        cy.log("Merged customer data:", JSON.stringify(mergedData));
        return cy.wrap(mergedData);
    });
});

/**
 * Wait for the global loader to disappear from the page.
 * Retries until the loader is no longer visible or the timeout is reached.
 * @param timeout The maximum time to wait for the loader to disappear (default is 20 seconds).
 */
Cypress.Commands.add('waitForLoaderToDisappear', (timeout = 30000): Cypress.Chainable<Element> => {
    const selector = 'div.loading-mask[data-role=loader]:not(.salecycle-loader)';
    // Install a one‐time failure handler that will catch our “loader never hid” assertion.
    cy.once('fail', (err) => {
        if (err.message.includes('loader gone or hidden')) {
            // Only swallow the specific “loader still present” failure
            Cypress.log({
                name: 'waitForLoaderToDisappear',
                message: ':stopwatch: loader still present or visible after timeout, continuing',
            });
            return false;
        }
        // For any other failure, rethrow so Cypress still fails the test
        throw err;
    });
    // Now poll for the loader: success if it’s gone or hidden.
    return cy.get(selector, { timeout, log: false })
        .should(($els) => {
            const goneOrHidden = $els.length === 0 || $els.is(':hidden');
            // if this expectation fails, it triggers our .once('fail') above
            expect(goneOrHidden, 'loader gone or hidden').to.be.true;
        }) as unknown as Cypress.Chainable<Element>;
});

/**
 * Visit a product detail page (PDP) based on the product type and customer data.
 * @param productType The type of product (e.g., "simple_product" or "configurable_product").
 * @param customerData The customer data containing product links.
 * @returns A Cypress Chainable object for the AUT window.
 */
Cypress.Commands.add("visitProductPDP", (productType: "simple_product" | "configurable_product",
    customerData: any): Cypress.Chainable<Cypress.AUTWindow> => {
    // Ensure product links exist in the customer data
    if (!customerData || !customerData.product_links) {
        throw new Error("Product links not found in customer data.");
    }

    // Retrieve the product link for the specified product type
    const productLink = customerData.product_links[productType];
    if (!productLink || productLink.trim() === "") {
        throw new Error(
            `Link for product type "${productType}" not found in customer data.`
        );
    }

    // Construct the final URL by appending the product link to the base URL
    const finalUrl =
        (baseUrl.endsWith("/") ? baseUrl : baseUrl + "/") + productLink;

    return cy.visit(finalUrl, {
        auth: {
            username: creds.user,
            password: creds.password,
        },
        failOnStatusCode: false,
    });
});


/**
 * Visit a product listing page (PLP) based on the product type and customer data.
 * @param productType The type of product (e.g., "simple_product_list" or "configurable_product_list").
 * @param customerData The customer data containing product links.
 * @returns A Cypress Chainable object for the AUT window.
 */
Cypress.Commands.add("visitProductPLP", (productType: "simple_product_list" | "configurable_product_list",
    customerData: any): Cypress.Chainable<Cypress.AUTWindow> => {
    // Ensure product links exist in the customer data
    if (!customerData || !customerData.product_links) {
        throw new Error("Product links not found in customer data.");
    }

    // Retrieve the product link for the specified product type
    const productLink = customerData.product_links[productType];
    if (!productLink || productLink.trim() === "") {
        throw new Error(
            `Link for list of product type "${productType}" not found in customer data.`
        );
    }

    // Construct the final URL by appending the product link to the base URL
    const finalUrl =
        (baseUrl.endsWith("/") ? baseUrl : baseUrl + "/") + productLink;

    return cy.visit(finalUrl, {
        auth: {
            username: creds.user,
            password: creds.password,
        },
        failOnStatusCode: false,
    });
});

/**
 * Accept cookies by clicking the "I accept all" button in the cookie widget.
 * This command uses the selector defined in the CookiesWidget page object.
 * It also includes a soft assertion to check if the button is visible before clicking it.
 */
Cypress.Commands.add("acceptCookies", () => {
    cy.get(CookiesWidget.acceptCookiesButton, { includeShadowDom: true })
        .then($btn => {
            cy.softAssert(() => {
                expect($btn, 'accept-cookies button should be enabled').to.be.enabled
            });
            cy.wrap($btn).click({ force: true });
        })
});

/**
 * Reject cookies by clicking the "I reject all" button in the cookie widget.
 * This command uses the selector defined in the CookiesWidget page object.
 * It also includes a soft assertion to check if the button is visible before clicking it.
 */
Cypress.Commands.add("rejectCookies", () => {
    cy.get(CookiesWidget.rejectCookiesButton, { includeShadowDom: true })
        .then($btn => {
            cy.softAssert(() => {
                expect($btn, 'reject-cookies button should be enabled').to.be.enabled
            });
        }).click({ force: true });
});

/**
 * Click the "Cookie settings" button in the cookie widget and accept all cookies.
 * This command uses the selector defined in the CookiesWidget page object.
 */
Cypress.Commands.add("cookieSettings", () => {
    cy.get(CookiesWidget.cookieSettingsButton, { includeShadowDom: true })
        .should("be.visible")
        .click({ force: true });
    cy.get(CookiesWidget.cookieSettingsAcceptAllButton, { includeShadowDom: true })
        .should("be.visible")
        .click({ force: true });
});

/**
 * Sign up for the newsletter using the provided data.
 * This command uses the selector defined in the NewsletterPopup page object.
 * @param data The data to fill in the newsletter form.
 */
Cypress.Commands.add("signUpNewsletter", (data: any) => {
    cy.get(NewsletterPopup.newsletterFirstName, { includeShadowDom: true, })
        .clear().type(data.shipping_information.first_name);
    cy.get(NewsletterPopup.newsletterLastName, { includeShadowDom: true, })
        .clear().type(data.shipping_information.last_name);
    cy.get(NewsletterPopup.newsletterEmail, { includeShadowDom: true, })
        .clear().type(data.shipping_information.email);
    cy.get(NewsletterPopup.newsletterSubmitButton, { includeShadowDom: true, })
        .click({ force: true });
    cy.get(NewsletterPopup.newsletterSuccessMessage, { includeShadowDom: true, })
        .should("be.visible");
});

/**
 * Close the newsletter popup by clicking the close button.
 * This command uses the selector defined in the NewsletterPopup page object.
 */
Cypress.Commands.add("closeNewsletter", (language?: string) => {
    cy.get(NewsletterPopup.newsletterCloseButton, { includeShadowDom: true, timeout: 30000, })
        .then($modal => {
            cy.softAssert(() => {
                expect($modal, 'newsletter close button should be visible').to.be.visible
            });
        }).click({ force: true });
});

/**
 * Add a simple product to the cart by clicking the "Add to Cart" button.
 * From the product listing page (PLP).
 * This command uses the selector defined in the ProductListingPage page object.
 * @param index The index of the product to add (default is 0).
 */
Cypress.Commands.add("addSimpleProductToCartFromPLP", (index: number = 0) => {
    cy.get(ProductListingPage.addToCartButton).eq(index).click();
    cy.waitForLoaderToDisappear();
    cy.wait(2500);
    cy.openMiniCart();
    cy.get(MiniCartPage.productList).should("have.length.greaterThan", 0);
});

/**
 * Add a simple product to the cart by clicking the "Add to Cart" button.
 * From the product listing page (PLP).
 * This command uses the selector defined in the ProductListingPage page object.
 * @param index The index of the product to add (default is 0).
 */
Cypress.Commands.add("addSimpleProductToCartFromPDP", () => {
    cy.waitForLoaderToDisappear();
    cy.wait(4000);
    cy.get(ProductDetailPage.addToCartButton)
        .then($btn => {
            const visible = $btn.is(":visible");
            const enabled = $btn.is(":enabled");
            const notifyMe = $btn.hasClass("notifyme");

            if (visible && enabled && !notifyMe) {
                cy.log("→ Product available on stock, clicking Add-to-Cart");
                return cy.wrap($btn).click({ force: true }).then(() => null);
            }
            cy.log("→ Product not available, Not clicking Add-to-Cart");
            return null;
        });

    cy.waitForLoaderToDisappear();
    cy.wait(2500);
    cy.openMiniCart();
    cy.get(MiniCartPage.productList).should("have.length.greaterThan", 0);
});

/**
 * Select color and size options in the product quick view.
 * Add a configurable product to the cart by clicking the "Add to Cart" button.
 * This command uses the selector defined in the ProductListingPage page object.
 * @param index The index of the product to add (default is 0).
 */
Cypress.Commands.add("addConfigurableProductToCartFromPLP", (index = 0) => {
    // open quick-view
    cy.waitForLoaderToDisappear();
    cy.get(ProductListingPage.addToCartButton).eq(index).click();
    cy.waitForLoaderToDisappear();
    cy.get(ProductQuickView.modal).should("be.visible");

    // *new* find & click first in-stock variant
    cy.findAndClickFirstInStockVariant();

    // verify quick-view closed and mini-cart shows at least one item
    cy.get(ProductQuickView.modal)
        .should("not.be.visible")
        .and("not.have.class", "_show");
    cy.waitForLoaderToDisappear();
    cy.wait(2500); // wait for mini cart to open
    cy.openMiniCart();
    cy.get(MiniCartPage.productList).should("have.length.greaterThan", 0);
});

/**
 * Select color and size options in the product quick view.
 * Add a configurable product to the cart by clicking the "Add to Cart" button from the PDP
 * This command uses the selector defined in the ProductListingPage page object.
 * @param index The index of the product to add (default is 0).
 */
Cypress.Commands.add("addConfigurableProductToCartFromPDP", () => {
    cy.waitForLoaderToDisappear();
    cy.wait(4000);
    // *new* find & click first in-stock variant
    cy.findAndClickFirstInStockVariant();

    cy.waitForLoaderToDisappear();
    cy.wait(2500); // wait for mini cart to open
    cy.openMiniCart();
    cy.get(MiniCartPage.productList).should("have.length.greaterThan", 0);
});

/**
 * Select the first available color option in the product quick view.
 */
Cypress.Commands.add("selectAvailableColorOption", () => {
    cy.waitForLoaderToDisappear();
    cy.get(ProductQuickView.colorOptionList)
        .not(".disabled")
        .should("have.length.greaterThan", 0)
        .first().click({ force: true });
});

/**
 * Select the first available size option in the product quick view.
 */
Cypress.Commands.add("selectAvailableSizeOption", () => {
    cy.waitForLoaderToDisappear();
    cy.get(ProductQuickView.sizeOptionList)
        .not(".disabled")
        .should("have.length.greaterThan", 0)
        .first().click({ force: true });
});

/**
 * Find and click the first in-stock variant of a product in the quick view.
 * This command iterates through available color and size options until it finds a variant that is in stock.
 * If no in-stock variant is found, it throws an error.
 * @returns A Cypress Chainable object for the add to cart button.
 */
Cypress.Commands.add("findAndClickFirstInStockVariant", (): Cypress.Chainable<null> => {
    const colorsSel = ProductQuickView.colorOptionList;
    const sizesSel = ProductQuickView.sizeOptionList;
    const addBtnSel = ProductQuickView.addToCartButton;

    // ─────────────────────────────────────────────────────────────────
    // 1) wait for exactly one color to be pre-selected
    // ─────────────────────────────────────────────────────────────────
    cy.log("Waiting for default color selection…");
    cy.get(colorsSel, { timeout: 2000 }).then($allColors => {
        const $enabled = $allColors.not(".disabled");
        const $pre = $enabled.filter(".selected");

        if ($pre.length > 0) {
            cy.log("✅  Color already pre-selected");
        } else {
            cy.log("⚠️  No color pre-selected → clicking first enabled color");
            cy.wrap($enabled.first())
                .click({ force: true })
                .then(() => cy.waitForLoaderToDisappear());
        }
    });
    // ───────────────────────────────────────────────────────────────
    // 2) ensure one enabled size is selected; if not, pick the first
    // ───────────────────────────────────────────────────────────────
    cy.get(sizesSel, { timeout: 2000 }).then($allSizes => {
        const $enabled = $allSizes.not(".disabled");
        const $pre = $enabled.filter(".selected");

        if ($pre.length > 0) {
            cy.log("✅  Size already pre-selected");
        } else {
            cy.log("⚠️  No size pre-selected → clicking first enabled size");
            cy.wrap($enabled.first())
                .click({ force: true })
                .then(() => cy.waitForLoaderToDisappear());
        }
    });

    // ─────────────────────────────────────────────────────────────────
    // 3) now check / click the Add-to-Cart button as before
    // ─────────────────────────────────────────────────────────────────
    cy.log("Checking default Add-to-Cart button…");
    return cy.get(addBtnSel).then($btn => {
        const visible = $btn.is(":visible");
        const enabled = $btn.is(":enabled");
        const notifyMe = $btn.hasClass("notifyme");

        if (visible && enabled && !notifyMe) {
            cy.log("→ Default variant in stock, clicking Add-to-Cart");
            return cy.wrap($btn).click().then(() => null);
        }

        cy.log("→ Default not available, falling back to full search");
        return searchAllVariants();
    });

    // ───────────────────────────────────────────────────────────────────────────
    // Your existing full-search routine, unchanged
    // ───────────────────────────────────────────────────────────────────────────
    function searchAllVariants(): Cypress.Chainable<null> {
        const colorEls = Cypress.$(colorsSel).not(".disabled").toArray() as HTMLElement[];

        function tryColor(i: number): Cypress.Chainable<null> {
            if (i >= colorEls.length) {
                throw new Error("No in-stock variants found for any combination");
            }
            cy.log(`Trying color #${i + 1}`);
            return cy.wrap(colorEls[i])
                .click({ force: true })
                .then(() => cy.waitForLoaderToDisappear())
                .then(() => trySizes(i, 0));
        }

        function trySizes(colorIdx: number, j: number): Cypress.Chainable<null> {
            return cy.get(sizesSel).not(".disabled").then(($sizes) => {
                const sizeEls = Array.from($sizes.toArray()) as HTMLElement[];
                if (j >= sizeEls.length) {
                    return tryColor(colorIdx + 1);
                }
                cy.log(`-- Trying size #${j + 1}`);
                return cy.wrap(sizeEls[j])
                    .click({ force: true })
                    .then(() => cy.waitForLoaderToDisappear())
                    .then(() => cy.get(addBtnSel, { timeout: 1500 }))
                    .then(($btn2) => {
                        const v = $btn2.is(":visible");
                        const e = $btn2.is(":enabled");
                        const nm = $btn2.hasClass("notifyme");
                        if (v && e && !nm) {
                            cy.log("→ In-stock variant found, clicking Add to Cart");
                            return cy.wrap($btn2).click().then(() => null);
                        }
                        cy.log(`-- Size #${j + 1} not ready (notifyMe=${nm}), next`);
                        return trySizes(colorIdx, j + 1);
                    });
            });
        }

        return tryColor(0);
    }
});




/**
 * Remove a product from the cart by clicking the "Remove" button.
 * This command uses the selector defined in the MiniCartPage page object.
 * @param index The index of the product to remove (default is 0).
 */
Cypress.Commands.add("removeProductFromCart", (index: number = 0) => {
    cy.get(MiniCartPage.removeFromCartButton)
        .should("have.length.greaterThan", 0)
        .eq(index).click();
    cy.waitForLoaderToDisappear();
});

/**
 * Close the mini cart by clicking the close button.
 */
Cypress.Commands.add("closeMiniCart", () => {
    cy.get(MiniCartPage.closeButton).should("be.visible").click();
    cy.waitForLoaderToDisappear();
    cy.get(MiniCartPage.miniCartModal)
        .should("not.be.visible").and("not.have.class", "_show");
});

/**
 * Open the mini cart by clicking the open button if it is not already visible.
 * This command uses the selector defined in the MiniCartPage page object.
 */
Cypress.Commands.add("openMiniCart", (): Cypress.Chainable<JQuery<Element>> => {
    // 1) Wait up to 20s for the mini‐cart element to exist
    cy.get(MiniCartPage.miniCartModal, { timeout: 20_000 })
        .then($cart => {
            // 2) If it isn’t already open, click the open‐button once
            if (!$cart.hasClass("_show")) {
                cy.log("Mini Cart not open—clicking open button");
                cy.get(MiniCartPage.openButton)
                    .should("be.visible")
                    .click({ force: true });
            } else {
                cy.log("Mini Cart already open");
            }
        });
    // 3) Wait for any loader mask to disappear
    cy.waitForLoaderToDisappear();
    // 4) Finally return the product list chainable so .openMiniCart() yields it
    return cy.get(MiniCartPage.productList, { timeout: 20_000 })
        .should("be.visible") as unknown as Cypress.Chainable<JQuery<Element>>;
});

/**
 * Check the number of products in the mini cart.
 * @param count The expected number of products in the mini cart.
 */
Cypress.Commands.add("checkMiniCartCount", (count: number) => {
    cy.openMiniCart();
    cy.waitForLoaderToDisappear();
    cy.get(MiniCartPage.productList).should("have.length", count);
});

/**
 * Get the product name from the mini cart based on the index.
 * @param index The index of the product in the mini cart.
 */
Cypress.Commands.add("getProductNameFromMiniCart", (index: number) => {
    return cy.get(MiniCartPage.productList)
        .eq(index)
        .find(MiniCartPage.productName).invoke("text")
        .then((text) => text.trim());
});


/**
 * Go to the checkout page from the mini cart by clicking the checkout button.
 */
Cypress.Commands.add("clickCheckoutFromMiniCart", () => {
    cy.openMiniCart();
    cy.waitForLoaderToDisappear();
    cy.get(MiniCartPage.checkoutButton)
        .should("be.visible").click();
});

/**
 * Click the "View and Edit Cart" button in the mini cart.
 */
Cypress.Commands.add("clickViewAndEditCart", () => {
    cy.waitForLoaderToDisappear();
    cy.get(MiniCartPage.viewEditCartButton)
        .should("be.enabled").click();
});

/**
 * Get the subtotal value from the cart page.
 * @returns The subtotal value as a number.
 */
Cypress.Commands.add("getSubtotalValueOfMiniCart", () => {
    cy.openMiniCart();
    cy.waitForLoaderToDisappear();
    return cy.get(MiniCartPage.subTotalCart)
        .invoke("text")
        .then((text) => {
            // Remove currency symbols and commas, then parse as a float
            const normalizedText = text.replace(/[^0-9.,]/g, "").replace(/,/g, "");
            const parsedValue = parseFloat(normalizedText);
            if (isNaN(parsedValue)) {
                throw new Error(`Unable to parse subtotal value: "${text}"`);
            }
            return parsedValue;
        });
});

/**
 * Fill in the shipping information form with the provided data.
 * @param data The data to fill in the shipping information form.
 */
Cypress.Commands.add("fillShippingInformation", (data: any) => {
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.shippingEmail)
        .clear().type(data.shipping_information.email)
        .should("have.value", data.shipping_information.email);
    cy.get(CheckoutPage.shippingFirstName)
        .clear().type(data.shipping_information.first_name)
        .should("have.value", data.shipping_information.first_name);
    cy.get(CheckoutPage.shippingLastName)
        .clear().type(data.shipping_information.last_name)
        .should("have.value", data.shipping_information.last_name);
    cy.get(CheckoutPage.shippingPhone)
        .clear().type(data.shipping_information.phone_number)
        .should("have.value", data.shipping_information.phone_number);
    cy.get(CheckoutPage.shippingStreet)
        .clear().type(data.shipping_information.street_address)
        .should("have.value", data.shipping_information.street_address);
    cy.get(CheckoutPage.shippingCity)
        .clear().type(data.shipping_information.city)
        .should("have.value", data.shipping_information.city);
    cy.get(CheckoutPage.shippingZipCode)
        .clear().type(data.shipping_information.zip_code)
        .should("have.value", data.shipping_information.zip_code);
    cy.get(CheckoutPage.shippingRegion)
        .select(data.shipping_information.region)
        .find("option:selected")
        .should("have.text", data.shipping_information.region);
});

/**
 * Click the "Proceed to Shipping Method" button in the checkout page.
 */
Cypress.Commands.add("clickProceedToShippingMethod", () => {
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.proceedToShippingMethodButton)
        .should("be.enabled")
        .click({ force: true });
});

/**
 * Select a shipping method from the list based on the index.
 * @param index The index of the shipping method to select (default is 0).
 */
Cypress.Commands.add("selectShippingMethod", (index: number = 0) => {
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.shippingMethodList)
        .should("have.length.greaterThan", 0)
        .eq(index).click({ force: true });
});

/**
 * Click the "Proceed to Payment Method" button in the checkout page.
 */
Cypress.Commands.add("clickProceedToPaymentMethod", () => {
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.proceedToPaymentButton)
        .should("be.enabled")
        .click({ force: true });
});

/**
 * Select a payment method from the list based on the option index.
 * @param option The index of the payment method to select (default is 0).
 * @throws An error if the option is invalid.
 * 0-Credit Card     1-Pay later 2-PayPal 3-Google Pay
 * 0-Carte de crédit 1-Pay later 2-PayPal 3-Google Pay
 */

Cypress.Commands.add("selectPaymentMethod", (option: number) => {
    cy.waitForLoaderToDisappear();
    const paymentMethodTexts: Record<string, string[]> = {
        en: ["Credit Card", "Pay later", "PayPal", "Google Pay"],
        fr: ["Carte de crédit", "Pay later", "PayPal", "Google Pay"],
    };

    // Verifies if the option is valid according to the language
    const paymentMethodText =
        paymentMethodTexts[langEnv]?.[option] ?? paymentMethodTexts["en"][option];

    if (!paymentMethodText) {
        throw new Error(`Invalid payment method option: ${option}`);
    }

    // Selects the payment method according to the language
    cy.get(CheckoutPage.paymentMethodOptionList)
        .contains(paymentMethodText, { matchCase: false })
        .should("be.visible")
        .click({ force: true });
});


/**
 * Get the body of an iframe when it is ready.
 * @param selector The selector for the iframe element.
 * @returns A Cypress Chainable object for the iframe body.
 */
Cypress.Commands.add('getIframeBodyWhenReady', (selector: string): Cypress.Chainable<JQuery<Element>> => {
    // Wait for the iframe to be available and loaded
    return cy
        .get(selector, { timeout: 20000 })
        // Manual polling to check if the iframe is ready every 200ms
        .then($iframe => {
            const iframeEl = $iframe[0] as HTMLIFrameElement;
            return new Cypress.Promise<Element>(resolve => {
                const check = () => {
                    const doc = iframeEl.contentDocument;
                    if (
                        doc &&
                        doc.readyState === 'complete' &&
                        doc.body &&
                        doc.body.childElementCount > 0
                    ) {
                        // Resolve the promise with the iframe body
                        resolve(doc.body as Element);
                    } else {
                        // Retry after 200ms if the iframe is not ready
                        setTimeout(check, 200);
                    }
                };
                // Start checking the iframe readiness
                check();
            });
        })
        // Wrap the body in a Cypress chainable object
        .then($body => cy.wrap($body));
});

/**
 * Fill in the payment information form with the provided data.
 * @param data The data to fill in the payment information form.
 */
Cypress.Commands.add("fillPaymentInformation", (data: any) => {
    cy.waitForLoaderToDisappear();
    cy.getIframeBodyWhenReady(CheckoutPage.creditCardHolderNameIframe)
        .find(CheckoutPage.creditCardHolderName).should('be.visible')
        .clear().type(data.credit_card.cardholder_name);
    cy.getIframeBodyWhenReady(CheckoutPage.creditCardNumberIframe)
        .find(CheckoutPage.creditCardNumber).should("be.visible")
        .clear().type(data.credit_card.number);
    cy.getIframeBodyWhenReady(CheckoutPage.creditCardExpirationIframe)
        .find(CheckoutPage.creditCardExpiration).should("be.visible")
        .clear().type(data.credit_card.expiration);
    cy.getIframeBodyWhenReady(CheckoutPage.creditCardCVVIframe)
        .find(CheckoutPage.creditCardCVV).should("be.visible")
        .clear().type(data.credit_card.cvv);
});

/**
 * Click the "Place Order" button in the checkout page.
 * @param language The language to use for the button text (default is undefined).
 */
Cypress.Commands.add("clickPlaceOrder", (language?: string) => {
    cy.wait(2500);
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.placeOrderButton)
        .should("be.enabled")
        .click();
    cy.waitForLoaderToDisappear();
});

/**
 * Check the order confirmation message after placing an order.
 * @param language The language to use for the confirmation message (default is undefined).
 */
Cypress.Commands.add("checkOrderConfirmationMessage", (language?: string) => {
    cy.waitForLoaderToDisappear();
    const confirmationMessage =
        (langEnv === "fr"
            ? "Merci de votre achat!"
            : "Thank you for your purchase!");
    cy.waitForLoaderToDisappear();
    cy.get(CheckoutPage.orderConfirmationMessage, { timeout: 60000 })
        .contains(confirmationMessage)
        .should("be.visible");
});

/**
 * Click the "Sign In" button in the checkout page and fill in the credentials.
 * @param user The username or email address for sign-in.
 * @param password The password for sign-in.
 */
Cypress.Commands.add("checkoutSignIn", (user: string, password: string) => {
    cy.get(CheckoutPage.signInButton)
        .should("be.visible")
        .click({ force: true });
    cy.get("input#email").clear().type(user);
    cy.get("input#password").clear().type(password);
    cy.get("button")
        .contains(/sign ?in/i)
        .click();
});

/**
 * Declare global types for Cypress commands.
 * This allows TypeScript to recognize custom commands added to Cypress.
 */
declare global {
    namespace Cypress {
        interface Chainable<Subject = any> {
            addConfigurableProductToCartFromPDP(): Chainable<Element>;
            visitProductPDP(productType: "simple_product" | "configurable_product", customerData: any)
                : Chainable<Cypress.AUTWindow>;
            softAssert(fn: () => void): Chainable<Subject>;
            allureScreenshot(name?: string): Chainable<Subject>;
            cookieSettings(): Chainable<Element>;
            visitWithCred(): Chainable<AUTWindow>;
            getCustomerData(): Chainable<any>;
            waitForLoader(timeout?: number): Chainable<Element>;
            waitForLoaderToDisappear(timeout?: number): Chainable<Element>;
            acceptCookies(language?: string): Chainable<Element>;
            rejectCookies(): Chainable<Element>;
            closeNewsletter(language?: string): Chainable<Element>;
            signUpNewsletter(language?: string): Chainable<Element>;
            visitProductPLP(productType: "simple_product_list" | "configurable_product_list", customerData: any)
                : Chainable<Cypress.AUTWindow>;
            findAndClickFirstInStockVariant(): Cypress.Chainable<null>;
            addSimpleProductToCartFromPLP(index: number): Chainable<Element>;
            addSimpleProductToCartFromPDP(): Chainable<Element>;
            addConfigurableProductToCartFromPLP(index: number): Chainable<Element>;
            getProductNameFromMiniCart(index: number): Chainable<string>;
            clickCheckoutFromMiniCart(): Chainable<Element>;
            clickViewAndEditCart(): Chainable<Element>;
            getSubtotalValueOfMiniCart(): Chainable<number>;
            getSubtotalValueOfCart(): Chainable<number>;
            fillShippingInformation(data: any): Chainable<Element>;
            clickProceedToShippingMethod(): Chainable<Element>;
            selectShippingMethod(index: number): Chainable<Element>;
            clickProceedToPaymentMethod(): Chainable<Element>;
            selectPaymentMethod(option: number): Chainable<Element>;
            fillPaymentInformation(data: any): Chainable<Element>;
            clickPlaceOrder(language?: string): Chainable<Element>;
            checkOrderConfirmationMessage(language?: string): Chainable<Element>;
            checkoutSignIn(user: string, password: string): Chainable<Element>;
            closeMiniCart(): Chainable<Element>;
            openMiniCart(): Chainable<JQuery<Element>>;
            checkMiniCartCount(count: number): Chainable<Element>;
            selectAvailableColorOption(): Chainable<Element>;
            selectAvailableSizeOption(): Chainable<Element>;
            removeProductFromCart(index: number): Chainable<Element>;
            getIframeBodyWhenReady(selector: string): Chainable<JQuery<Element>>;
        }
    }
}

export const __dummy = 0;
//export { };
