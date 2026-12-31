# Tier UI

[![Repository Standards](https://img.shields.io/badge/dynamic/json?color=blue&logo=github&label=MoJ%20Compliant&query=%24.message&url=https%3A%2F%2Foperations-engineering-reports.cloud-platform.service.justice.gov.uk%2Fapi%2Fv1%2Fcompliant_public_repositories%2Fhmpps-tier-ui)](https://operations-engineering-reports.cloud-platform.service.justice.gov.uk/public-report/hmpps-tier-ui "Link to report")

A user interface for the [HMPPS Tier API](https://github.com/ministryofjustice/hmpps-tier).
Try it out in the dev environment: https://tier-dev.hmpps.service.justice.gov.uk

## Get started

### Pre-requisites

You'll need to install:

* [Node.js 26.x](https://nodejs.org/download/release/latest-v26.x)

If you use [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm), run `nvm install` or `fnm use --install-if-missing` at the project root to select the Node.js version from `.nvmrc`.

## Installing dependencies
By default no pre or post install scripts will be run during npm install. Instead a list of configured install scripts will be run via the npm script allowlist tool.

Instead of running npm install, run npm run setup - this will run an npm ci to install any dependencies and then run any configured install scripts.

## Run the service

To run the service locally with an in-memory session store, a local user account, and dependencies running in WireMock:

```shell
npm run start:dev
```

Open http://localhost:3000 in your browser.

### Integrate with dev services

Alternatively, you can integrate your local UI with the dev/test services deployed on MOJ Cloud Platform.
This removes the need for using Docker.

Create a `.env` file at the root of the project:

```properties
NODE_ENV=development
ENVIRONMENT=dev
REDIS_ENABLED=false
HMPPS_AUTH_URL=https://sign-in-dev.hmpps.service.justice.gov.uk/auth
MANAGE_USERS_API_URL=https://manage-users-api-dev.hmpps.service.justice.gov.uk
DELIUS_INTEGRATION_URL=https://tier-to-delius-dev.hmpps.service.justice.gov.uk
ARNS_API_URL=https://assess-risks-and-needs-dev.hmpps.service.justice.gov.uk
TIER_API_URL=https://hmpps-tier-dev.hmpps.service.justice.gov.uk
COMPONENT_API_URL=https://probation-frontend-components-dev.hmpps.service.justice.gov.uk
FEATURE_FLAGS_URL=https://feature-toggles-dev.hmpps.service.justice.gov.uk

```

Run the following to grab client credentials from the dev namespace:

```shell
kubectl -n hmpps-tier-dev get secret hmpps-tier-ui -o json \
| jq -r '.data | map_values(@base64d) | to_entries[] | "\(.key)=\(.value)"' \
| grep CLIENT >> .env
```

Then, start the UI service:

```shell
npm run start:dev
```

## Formatting

### Check formatting

`npm run lint`

### Fix formatting

`npm run lint:fix`

## Testing

### Run unit tests

`npm run test`

### Running integration tests

To run the Cypress integration tests locally:

```shell
# Start the UI in test mode
npm run start-feature:dev

# Run the tests in headless mode:
npm run int-test

# Or, run the tests with the Cypress UI:
npm run int-test-ui
```

The automated WCAG 2.2 AA checks exclude the shared fallback header when it is present, because it is supplied by the
probation frontend components dependency. The normal PDS header and the rest of the page remain in scope.
If violations are found, an HTML report is saved to `integration_tests/reports/accessibility.html`. In GitHub Actions,
this report and the Cypress JUnit results are available in the `npm_integration_test_artifacts` workflow artifact.

### Dependency Checks

The template project has implemented some scheduled checks to ensure that key dependencies are kept up to date.
If these are not desired in the cloned project, remove references to `check_outdated` job from `.circleci/config.yml`
