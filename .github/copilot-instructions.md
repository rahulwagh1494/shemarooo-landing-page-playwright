
# GitHub Copilot Instructions

## Project Overview
- Project: Shemaroo Hot Movies landing page automation.
- Framework: Playwright Test.
- Language: JavaScript (ES Modules).
- Browser: Chromium.
- Application: https://d1f7nxky0dzhxs.cloudfront.net/hot-movies-01

## Project Structure
- Main tests: tests/hemaroo.spec.js
- Page Object Model: tests/pages/landingPage.js
- Test data: tests/test-data/testData.js
- Configuration: playwright.config.js
- Documentation: README.md

## Coding Standards
- Use JavaScript ES module syntax.
- Follow the existing Page Object Model architecture.
- Reuse existing locators and helper methods.
- Use descriptive test names and sequential TC numbering.
- Prefer getByRole and stable locators.
- Use async/await consistently.
- Avoid unnecessary duplicate code.

## Playwright Rules
- Use Playwright Test assertions.
- Prefer locator-based waits and waitForResponse.
- Avoid arbitrary fixed waits.
- Keep tests independent.
- Respect the existing beforeEach setup.
- Do not modify unrelated tests or configuration.

## OTP Testing
- Distinguish mocked UI tests from real API integration tests.
- Use openOtpScreenWithMock() for OTP UI tests where appropriate.
- Use openOtpScreen() only when live API integration is required.
- Never repeatedly trigger live OTP requests.
- Treat rate-limited tests as skipped or blocked, not passed.
- Do not expose OTPs, credentials or authentication tokens.
- A mocked OTP send response does not validate backend OTP verification.

## API Testing
- Validate HTTP status codes and response bodies.
- Monitor the correct API endpoint and HTTP method.
- Distinguish UI validation from backend validation.
- Do not claim API success based only on UI visibility.

## Payment Safety
- Never enter real payment credentials.
- Never complete a real payment transaction.
- Stop payment-flow tests before transaction confirmation.

## Test Execution
Run a specific test:
npx playwright test tests/hemaroo.spec.js --grep "TC42" --headed

Run all tests:
npx playwright test

Open HTML report:
npx playwright show-report

## Change Management
- Inspect existing implementation before modifying code.
- Explain proposed changes before substantial refactoring.
- Make focused changes only.
- Preserve existing working functionality.
- Execute relevant tests after modifications.
- Report actual test results accurately.
- Never claim tests passed without successful execution.
