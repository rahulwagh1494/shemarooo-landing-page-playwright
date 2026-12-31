# Shemaroo Hot Movies – Playwright Automation

Automated UI and API-assisted test coverage for the Shemaroo Hot Movies landing page using **Playwright Test** and **JavaScript (ES Modules)**.

## Application Under Test

- **URL:** https://d1f7nxky0dzhxs.cloudfront.net/hot-movies-01
- **Framework:** Playwright Test
- **Language:** JavaScript
- **Browser:** Chromium
- **Test runner:** `@playwright/test`

## Project Structure

```text
js_new/
├── tests/
│   ├── pages/
│   │   └── landingPage.js       # Page Object Model for the landing page
│   ├── test-data/
│   │   └── testData.js          # Test data
│   └── hemaroo.spec.js          # Automated test cases
├── playwright.config.js         # Playwright configuration
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- Node.js and npm
- Git
- Chromium browser dependencies supported by Playwright

Check your installed versions:

```bash
node --version
npm --version
```

## Installation

Clone the repository and enter the project directory:

```bash
git clone git@github.com:rahulwagh1494/shemarooo-landing-page-playwright.git
cd shemarooo-landing-page-playwright
```

Install project dependencies:

```bash
npm install
```

Install the Playwright Chromium browser:

```bash
npx playwright install chromium
```

On Linux, if browser system dependencies are missing, run:

```bash
npx playwright install-deps chromium
```

## Running Tests

Run the complete test suite:

```bash
npx playwright test
```

Run tests with the browser visible:

```bash
npx playwright test --headed
```

Run a specific test by its title or test-case ID:

```bash
npx playwright test --grep "TC42" --headed
```

Run tests in Chromium:

```bash
npx playwright test --project=chromium
```

## Test Reports and Debugging

The project uses the HTML reporter. After a test run, open the report with:

```bash
npx playwright show-report
```

For a failed test, the configured Playwright settings capture a screenshot and retain a trace. You can inspect a trace with:

```bash
npx playwright show-trace test-results/<trace-file>.zip
```

The exact trace path is printed in the test output or stored under the Playwright test-results directory.

## Current Test Coverage

The suite includes coverage for areas such as:

- Landing page loading and key UI elements
- Subscription plan selection, including switching between plans
- Mobile number field visibility, length and input validation
- OTP screen and six-digit OTP input fields
- OTP field length and digit-entry behaviour
- OTP send and verification API behaviour where real backend integration is used
- Invalid OTP error handling
- Pay Now interaction and payment-flow initiation checks

Test-case IDs currently referenced in the suite include **TC16, TC17, TC30–TC42**. Refer to `tests/hemaroo.spec.js` for the exact current test names and assertions.

## OTP Test Strategy

The project contains two different OTP testing approaches:

### 1. Mocked OTP UI tests

Some UI tests intercept the OTP-send endpoint and return a controlled successful response. This allows the OTP screen and input-field behaviour to be tested without depending on the live OTP service.

These tests validate the UI flow and client-side behaviour. **They do not validate real OTP delivery or backend OTP verification.**

### 2. Real API integration tests

Other tests interact with the live OTP API. These tests depend on backend availability and any OTP request limits enforced by the service.

- A rate-limited or unavailable OTP request should be reported as **skipped/blocked**, not as a successful test.
- Avoid repeatedly triggering live OTP requests.
- Use only authorised test numbers and test environments.
- Do not commit OTPs, credentials, payment details, tokens, private keys or other secrets.

## Page Object Model

Reusable page locators and actions are maintained in:

```text
tests/pages/landingPage.js
```

The test specifications are maintained in:

```text
tests/hemaroo.spec.js
```

This separation keeps page interactions reusable and test scenarios easier to maintain.

## Git Workflow

Check the working tree:

```bash
git status
```

Stage the relevant source files:

```bash
git add tests/hemaroo.spec.js tests/pages/landingPage.js
```

Commit changes:

```bash
git commit -m "Describe your test changes"
```

Push to GitHub:

```bash
git push origin main
```

Avoid staging generated reports or test-result folders unless they are intentionally required in version control.

## Repository

[GitHub – Shemaroo Landing Page Playwright](https://github.com/rahulwagh1494/shemarooo-landing-page-playwright)

## Notes

- Tests are configured for Chromium.
- The configured base URL points to the Shemaroo Hot Movies landing page.
- Do not use arbitrary fixed waits where Playwright locator assertions or response waits can provide reliable synchronisation.
- Payment-flow tests should stop before entering payment credentials or confirming a transaction.
