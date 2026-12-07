import { defineConfig } from 'cypress'
import type { Result } from 'axe-core'
import { createHtmlReport } from 'axe-html-reporter'
import fs from 'node:fs'
import path from 'node:path'

const accessibilityReportPath = path.join(process.cwd(), 'integration_tests/reports/accessibility.html')

export default defineConfig({
  chromeWebSecurity: false,
  fixturesFolder: 'integration_tests/fixtures',
  screenshotsFolder: 'integration_tests/screenshots',
  videosFolder: 'integration_tests/videos',
  reporter: 'cypress-multi-reporters',
  reporterOptions: {
    configFile: 'reporter-config.json',
  },
  taskTimeout: 60000,
  e2e: {
    baseUrl: 'http://localhost:3007',
    excludeSpecPattern: '**/!(*.cy).ts',
    specPattern: 'integration_tests/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'integration_tests/support/index.ts',
    setupNodeEvents(on) {
      const accessibilityViolations: Result[] = []

      on('before:run', () => {
        accessibilityViolations.length = 0
        fs.rmSync(accessibilityReportPath, { force: true })
      })

      on('task', {
        logA11ySuccess() {
          process.stdout.write(
            '*****************************************\n** axe: No accessibility errors found. **\n*****************************************\n',
          )
          return null
        },
        logA11yViolations(violations: Result[]) {
          accessibilityViolations.push(...violations)
          violations.forEach(violation => {
            process.stderr.write(`axe ${violation.impact}: ${violation.help} (${violation.helpUrl})\n`)
            violation.nodes.forEach(node => {
              process.stderr.write(`  ${node.target.join(', ')}: ${node.failureSummary}\n`)
            })
          })
          const html = createHtmlReport({
            results: { violations: accessibilityViolations },
            options: { doNotCreateReportFile: true },
          })
          if (html.startsWith('Failed to create HTML report due to an error')) {
            throw new Error(html)
          }
          fs.mkdirSync(path.dirname(accessibilityReportPath), { recursive: true })
          fs.writeFileSync(accessibilityReportPath, html)
          return null
        },
      })
    },
  },
  allowCypressEnv: false,
})
