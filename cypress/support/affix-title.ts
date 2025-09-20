/// <reference types="@shelex/cypress-allure-plugin" />

Cypress.on('test:before:run', (_attrs, test) => {
  const brand = Cypress.env('BRAND')
  const country = Cypress.env('COUNTRY')
  const lang = Cypress.env('LANGUAGE')
  const suffix = ` [${brand}/${country}-${lang}]`

  // 1) Mutate the Mocha title + breadcrumb
  if (!test.title.endsWith(suffix)) {
    test.title += suffix
    const p = test.titlePath()
    p[p.length - 1] = test.title
  }

  // 2) Tell Allure to use that mutated title
  const allure = (Cypress as any).Allure.reporter.getInterface()
  allure.testName(test.title)

  // 3) Push your parameters
  allure.parameter('brand', brand)
  allure.parameter('country', country)
  allure.parameter('language', lang)
})
