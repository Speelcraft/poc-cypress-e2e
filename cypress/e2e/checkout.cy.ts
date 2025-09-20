/// <reference types="@shelex/cypress-allure-plugin" />

describe("Checkout without Sign In", () => {
    let customerData: any;

    // Suite setup: load customer once
    before(() => {
        cy.intercept({ resourceType: /xhr|fetch/ }, { log: false });
        cy.getCustomerData().then((data) => {
            customerData = data;
        });
    });

    // Before each test: visit home & accept cookies
    beforeEach(() => {
        cy.allure().feature("Checkout Flow").story("Simple & Configurable Products");
        //cy.viewport(393, 852);
        cy.allure().step("Visit Home Page", true);
        cy.visitWithCred();
        cy.acceptCookies();
    });

    it("Simple product checkout from PDP", () => {
        cy.allure()
            .tag('regression')
            .tag('desktop')
            .severity("critical")
            .story("Simple Product from PDP")
            .issue(
                "ECOMM-1464",
                "https://brpdigital.atlassian.net/browse/ECOMM-1464"
            )
            .tms(
                "25733",
                "https://brpdigital.testrail.net/index.php?/cases/view/25733"
            );

        // 1) Open product page
        cy.allure().step("Open Simple Product page", true);
        cy.visitProductPDP("simple_product", customerData);
        //cy.closeNewsletter();

        // 2) Add to mini-cart and verify
        cy.allure().step("Add simple product to Mini Cart", true);
        cy.addSimpleProductToCartFromPDP(); //0 = Fisrt product in the list
        cy.checkMiniCartCount(1);

        // 3) Checkout flow
        cy.allure().step("Proceed through shipping & payment", true);
        cy.clickCheckoutFromMiniCart();

        cy.allure().step("Fill in shipping information", false);
        cy.fillShippingInformation(customerData);
        cy.clickProceedToShippingMethod();

        cy.allure().step("Select shipping method", false);
        cy.selectShippingMethod(0);
        cy.clickProceedToPaymentMethod();

        cy.allure().step(
            "Select payment method and fill in information",
            false
        );
        cy.selectPaymentMethod(0);
        cy.fillPaymentInformation(customerData);
        cy.clickPlaceOrder();

        // 4) Final assertion + screenshot
        cy.allure().step("Verify order confirmation", false);
        cy.checkOrderConfirmationMessage();
        cy.allureScreenshot("order-confirmation-simple");
    });

    it("Configurable product checkout from PDP", () => {
        cy.allure()
            .tag('regression')
            .tag('desktop')
            .severity("critical")
            .story("Configurable Product from PDP")
            .issue(
                "ECOMM-1464",
                "https://brpdigital.atlassian.net/browse/ECOMM-1464"
            )
            .tms(
                "25733",
                "https://brpdigital.testrail.net/index.php?/cases/view/25733"
            );

        // 1) Open configurable listing
        cy.allure().step("Open Configurable Product Details", true);
        cy.visitProductPDP("configurable_product", customerData);
        //cy.closeNewsletter();

        // 2) Add to mini-cart and verify
        cy.allure().step("Add configurable product to Mini Cart", true);
        cy.addConfigurableProductToCartFromPDP(); //0 = Fisrt product in the list
        cy.checkMiniCartCount(1);

        // 3) Checkout flow
        cy.allure().step("Proceed through shipping & payment", true);
        cy.clickCheckoutFromMiniCart();

        cy.allure().step("Fill in shipping information", false);
        cy.fillShippingInformation(customerData);
        cy.clickProceedToShippingMethod();

        cy.allure().step("Select shipping method", false);
        cy.selectShippingMethod(0);
        cy.clickProceedToPaymentMethod();

        cy.allure().step(
            "Select payment method and fill in information",
            false
        );
        cy.selectPaymentMethod(0);
        cy.fillPaymentInformation(customerData);
        cy.clickPlaceOrder();

        // 4) Final assertion + screenshot
        cy.allure().step("Verify order confirmation", false);
        cy.checkOrderConfirmationMessage();
        cy.allureScreenshot("order-confirmation-configurable");
    });

    it("MOBILE - Simple product checkout from PDP", () => {
        cy.allure()
            .tag('regression')
            .tag('mobile')
            .severity("critical")
            .story("Simple Product from PDP")
            .issue(
                "ECOMM-1464",
                "https://brpdigital.atlassian.net/browse/ECOMM-1464"
            )
            .tms(
                "25733",
                "https://brpdigital.testrail.net/index.php?/cases/view/25733"
            );

        cy.viewport(393, 852); //Iphone 15

        // 1) Open product page
        cy.allure().step("Open Simple Product page", true);
        cy.visitProductPDP("simple_product", customerData);
        //cy.closeNewsletter();

        // 2) Add to mini-cart and verify
        cy.allure().step("Add simple product to Mini Cart", true);
        cy.addSimpleProductToCartFromPDP(); //0 = Fisrt product in the list
        cy.checkMiniCartCount(1);

        // 3) Checkout flow
        cy.allure().step("Proceed through shipping & payment", true);
        cy.clickCheckoutFromMiniCart();

        cy.allure().step("Fill in shipping information", false);
        cy.fillShippingInformation(customerData);
        cy.clickProceedToShippingMethod();

        cy.allure().step("Select shipping method", false);
        cy.selectShippingMethod(0);
        cy.clickProceedToPaymentMethod();

        cy.allure().step(
            "Select payment method and fill in information",
            false
        );
        cy.selectPaymentMethod(0);
        cy.fillPaymentInformation(customerData);
        cy.clickPlaceOrder();

        // 4) Final assertion + screenshot
        cy.allure().step("Verify order confirmation", false);
        cy.checkOrderConfirmationMessage();
        cy.allureScreenshot("order-confirmation-simple");
    });
});
