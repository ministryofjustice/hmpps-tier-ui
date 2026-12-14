import Page from '../pages/page'
import CalculationPage from '../pages/calculation'
import HistoryPage from '../pages/history'
import SummaryPage from '../pages/summary'
import { checkAccessibility, expectNormalisedText } from '../support/utils'

context('Summary page', () => {
  it('meets WCAG 2.2 AA accessibility standards', () => {
    cy.visit('/v3/case/A000006')
    checkAccessibility()
  })

  it('displays the summary page', () => {
    cy.visit('/case/A000006')
    cy.location('pathname').should('eq', '/v3/case/A000006')
    const page = Page.verifyOnPage(SummaryPage)

    page.headerCrn().should('have.text', 'A000006')
    page.headerDob().should('have.text', '15 May 1990')
    page
      .headerTier()
      .should('have.text', 'Tier: B')
      .should('have.attr', 'href', '/case/A000006')
      .should('have.attr', 'aria-label', 'Tier: B')
    page.headerProvisionalTag().should('not.exist')
    page.headerRosh().should('contain.text', 'RISK OF SERIOUS HARM').should('contain.text', 'MEDIUM')
    page
      .headerRsr()
      .should('contain.text', 'Combined serious reoffending predictor')
      .should('contain.text', 'MEDIUM')
      .should('contain.text', '1%')
      .should('contain.text', 'Dynamic')
    page.warnings().should('not.exist')

    expectNormalisedText(page.summaryText(), 'Alex Rivera has a tier of B, based on risk of reoffending.')
    page.summaryLink('Reoffending').should('have.attr', 'href', '/v3/case/A000006/calculation/#reoffending')
    page.summaryRow('Reoffending').should('contain.text', 'B')
    page.summaryRow('Sexual reoffending').should('contain.text', 'E')
    page.summaryRow('Risk of serious harm').should('contain.text', 'D')
    page.summaryRow('Lifer/IPP').should('contain.text', 'Not applicable')
    page.summaryRow('Domestic abuse').should('contain.text', 'E')
    page.summaryRow('Child protection').should('contain.text', 'F')
    page.summaryRow('Sexual offences').should('contain.text', 'E')
    page.summaryRow('Rape, indecent assault and other offences').find('td').should('have.text', 'E')
    page.summaryRow('Child sexual exploitation').find('td').should('have.text', 'E')
    page.summaryRow('Result').should('contain.text', 'B')
  })

  it('navigates to the calculation sections from the summary links', () => {
    cy.visit('/v3/case/A000006')
    const page = Page.verifyOnPage(SummaryPage)

    page.summaryLink('Reoffending').click()
    const calculationPage = Page.verifyOnPage(CalculationPage)
    cy.location('pathname').should('eq', '/v3/case/A000006/calculation/')
    cy.location('hash').should('eq', '#reoffending')
    calculationPage.section('reoffending').should('be.visible')

    cy.visit('/v3/case/A000006')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.summaryLink('Risk of serious harm').click()
    const mappaPage = Page.verifyOnPage(CalculationPage)
    cy.location('pathname').should('eq', '/v3/case/A000006/calculation/')
    cy.location('hash').should('eq', '#mappaRosh')
    mappaPage.section('mappaRosh').should('be.visible')
  })

  it('navigates to the calculation and history tabs', () => {
    cy.visit('/v3/case/A000006')
    const page = Page.verifyOnPage(SummaryPage)

    page.subNavigationLink('Calculation').click()
    const calculationPage = Page.verifyOnPage(CalculationPage)
    cy.location('pathname').should('eq', '/v3/case/A000006/calculation')
    calculationPage.reoffendingSummary().should('exist')

    cy.visit('/v3/case/A000006')
    const summaryPage = Page.verifyOnPage(SummaryPage)
    summaryPage.subNavigationLink('History').click()
    const historyPage = Page.verifyOnPage(HistoryPage)
    cy.location('pathname').should('eq', '/v3/case/A000006/history')
    historyPage.historyItems().should('have.length', 3)
  })

  it('handles limited access', () => {
    cy.visit('/v3/case/A000005')
    cy.get('body').should('contain.text', 'You are not authorised to view this case')
  })

  it('displays not supervised when the case has no active event', () => {
    cy.visit('/v3/case/A000007')
    const page = Page.verifyOnPage(SummaryPage)

    page.headerCrn().should('have.text', 'A000007')
    page.headerDob().should('have.text', '20 July 1987')
    page
      .headerTier()
      .should('have.text', 'Tier: Not supervised')
      .should('have.attr', 'aria-label', 'Tier: Not supervised')
    page.headerProvisionalTag().should('not.exist')
    page.warnings().should('not.exist')

    expectNormalisedText(
      page.summaryText(),
      'Sam Taylor has no applicable tier, as the case is not currently supervised.',
    )
    page.summaryRow('Result').should('contain.text', 'Not supervised')
    cy.contains('This tier is provisional').should('not.exist')
  })
})
