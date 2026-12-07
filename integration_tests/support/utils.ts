import type { ElementContext } from 'axe-core'

export function normaliseWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

export function expectNormalisedText(element: Cypress.Chainable, expectedText: string): void {
  element.invoke('text').then(text => {
    expect(normaliseWhitespace(text)).to.contain(expectedText)
  })
}

export function accessibilityContext(document: Document): ElementContext {
  return document.querySelector('.probation-common-fallback-header')
    ? { exclude: ['.probation-common-fallback-header'] }
    : document
}

export function checkAccessibility(): void {
  cy.injectAxe()
  cy.document().then(document => {
    cy.checkA11y(
      accessibilityContext(document),
      {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
      violations => cy.task('logA11yViolations', violations, { log: false }),
    )
    cy.task('logA11ySuccess', null, { log: false })
  })
}
