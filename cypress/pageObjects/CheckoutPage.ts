export const CheckoutPage = {
    signInButton: "#checkout-signin-btn",

    // Shipping information form
    shippingEmail: '#customer-email',
    shippingFirstName: 'input[name="firstname"]',
    shippingLastName: 'input[name="lastname"]',
    shippingPhone: 'input[name="telephone"]',
    shippingStreet: 'input[name="street[0]"]',
    shippingCity: 'input[name="city"]',
    shippingZipCode: 'input[name="postcode"]',
    shippingRegion: 'select[name="region_id"]',
    shippingCountry: 'select[name="country_id"]',

    // Buttons and lists
    proceedToShippingMethodButton: "#proceed-to-shipping-method",
    shippingMethodList: ".amcheckout-items tr .-radio",
    shippingMethodOption: "",

    //Payment section
    proceedToPaymentButton: "#proceed-to-payment",
    paymentMethodOptionList: '#co-payment-form .payment-method',

    //Braintree credit‑card fields inside hosted iframes
    creditCardHolderNameIframe: '#braintree-hosted-field-cardholderName',
    creditCardHolderName: '#cardholder-name',
    creditCardNumberIframe: '#braintree-hosted-field-number',
    creditCardNumber: '#credit-card-number',
    creditCardExpirationIframe: '#braintree-hosted-field-expirationDate',
    creditCardExpiration: '#expiration',
    creditCardCVVIframe: '#braintree-hosted-field-cvv',
    creditCardCVV: '#cvv',

    //Order placement and confirmation
    placeOrderButton: '._active .actions-toolbar .checkout ',
    orderConfirmationMessage: ".page-title span",
    orderConfirmationNumber: ".checkout-success p",
};