# Roadmap 1 — Playwright BDD Framework from Scratch

## Objective
Build a TypeScript automation framework using Playwright, playwright-bdd, Gherkin, Page Object Model (POM), and custom fixtures. Automate only the valid-login scenario for a user-provided application in this roadmap.

## Instructions for Codex

- Inspect the current workspace and existing files before making changes. Do not overwrite unrelated work.
- Execute the numbered steps in order, one phase at a time. Preserve the supplied code, naming conventions, and architecture unless a necessary compatibility fix is identified.
- Explain each step briefly, implement it, and report files changed and actual command results. Never claim a test passed without executing it.
- Stop at each phase checkpoint and wait for approval before starting the next phase. Stop on unresolved blockers; report the error and proposed fix.
- Do not introduce fixtures before Phase 3. Do not add hooks, utilities, additional scenarios, CI/CD, or other advanced abstractions in this roadmap.
- Never commit or print credentials. Use placeholders in tracked files. Ask the user to populate `.env` locally if credentials are missing.
- Use the installed dependency versions and verify compatibility. If a supplied command or API differs in the installed version, explain the minimum required change before proceeding.

---

## Phase 1 — Basic Framework Setup

### 1. Prerequisites

Install or verify:
- Node.js (supported LTS version) and npm.
- Visual Studio Code.
- TypeScript (installed locally in Step 3).
- Playwright Test for VS Code extension.
- Cucumber/Gherkin-supporting VS Code extension (prefer the official Cucumber extension).

```bash
node --version
npm --version
```

### 2. Create a project

From the intended project directory, initialize Playwright:

```bash
npm init playwright@latest
```

Choose the following options (prompt wording may vary):

| Prompt | Selection |
|---|---|
| Language | TypeScript |
| Test directory | tests |
| GitHub Actions workflow | No |
| Install Playwright browsers | Yes |

Configure `.gitignore`. Preserve existing useful entries and ensure these are present:

```gitignore
node_modules/
.env
.features-gen/
reports/
screenshots/
test-results/
playwright-report/
playwright/.cache/
```

Track `package-lock.json` and `.env.example`.

### 3. Add dependencies

```bash
npm install -D playwright-bdd
npm install dotenv
npm install -D typescript @types/node
```

### 4. Create `tsconfig.json`

This file defines TypeScript compiler behavior, enables strict type checking, and excludes generated artifacts. Playwright handles execution, so TypeScript does not need to emit JavaScript.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "types": ["node"],
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts", "playwright.config.ts"],
  "exclude": ["node_modules", ".features-gen", "reports", "test-results"]
}
```

### 5. Configure `playwright.config.ts`

Retain this as the central framework configuration. It controls BDD discovery, timeouts, reporting, browser settings, and environment-based navigation.

```typescript
import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import 'dotenv/config';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'src/steps/**/*.ts',
});

export default defineConfig({
  testDir,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    headless: false,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

### 6. Create folder structure

```text
ProjectName/
├── features/                 # login.feature added in Phase 2
├── src/
│   ├── pages/                # LoginPage.ts added in Phase 2
│   ├── steps/     # loginSteps.ts added in Phase 2
│   ├── hooks/                # reserved for later
│   ├── utils/                # reserved for later
│   └── config/               # fixtures.ts added in Phase 3
├── test-data/
├── reports/                  # generated reports; ignored by Git
├── screenshots/              # reserved for artifacts; ignored by Git
├── tests/                    # starter examples; remove after inspection
├── .gitignore
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── package-lock.json
```

Delete the `tests/` folder only after confirming it contains exclusively generated starter examples. BDD scenarios will be generated from feature files instead; keeping the starter tests is unnecessary. Do not delete user-authored tests. Playwright stores failure artifacts in `test-results/` by default, not `screenshots/`. Empty directories need not be tracked in Git.

### 7. Create `.vscode/settings.json`

These settings help the Cucumber extension discover feature files and matching step definitions, enabling navigation and editor assistance. They do not control runtime BDD generation.

```json
{
  "cucumber.features": ["features/**/*.feature"],
  "cucumber.glue": ["src/steps/**/*.ts"]
}
```

### 8. Create `.env` and `.env.example`

Environment variables separate credentials and application URLs from automation code. Keep `.env` local and use `.env.example` as a safe template.

Use this initial content for both files (do not overwrite existing local values):

```dotenv
BASE_URL=
LOGIN_USERNAME=
LOGIN_PASSWORD=
```

Leave all three values blank during Phase 1 unless already configured. At the Phase 1 checkpoint, ask the user for the application login URL, username, and password (prefer asking them to enter credentials directly into the local `.env` rather than chat). Do not proceed to Phase 2 until these values are configured and the user approves.

### Phase 1 checkpoint

- Confirm dependencies, folder structure, configuration files, and Git ignore rules.
- Run `npx tsc --noEmit` and resolve errors.
- Do not run BDD generation yet: no feature or step definitions exist.
- Report completion and explicitly ask for the login URL (`BASE_URL`), username (`LOGIN_USERNAME`), and password (`LOGIN_PASSWORD`). Ask the user to enter secrets locally in `.env`; never print them. Wait for configuration and approval before Phase 2.

---

## Phase 2 — Implementation of First Feature and Automation Code

### Execution flow

```mermaid
flowchart TD
    A[Login feature: Gherkin scenario] --> B[bddgen: generated Playwright test]
    B --> C[Playwright runner and page fixture]
    C --> D[Matching step definitions]
    D --> E[LoginPage object]
    E --> F[Browser interactions]
    F --> G[Successful login assertion]
    G --> H[Execution result and HTML report]
```

### 9. Create `features/login.feature`

```gherkin
Feature: Login Functionality

  @smoke
  Scenario: Login with valid credentials
    Given user navigates to login page
    When user enters valid username and password
    And user clicks on login button
    Then user should see the authenticated page
```

### 10. Create `src/pages/LoginPage.ts`

Follow the exact POM structure: type imports, private readonly locator declarations, constructor initialization, action methods, then locator getters. Keep assertions in step definitions. Before implementing, inspect the user-provided application using the approved login URL and identify reliable locators (prefer role, label, or test ID). Replace every selector placeholder below with verified application-specific locators; the authenticated marker must uniquely demonstrate successful login. If the application cannot be inspected or requires a different login flow, stop and ask the user for guidance. The code below is a generic template, not executable until selectors are resolved. The error locator is reserved for later use; if unavailable, ask before adapting it.

```typescript
import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly username_input: Locator;
  private readonly password_input: Locator;
  private readonly login_button: Locator;
  private readonly authenticated_page_marker: Locator;
  private readonly error_message: Locator;

  constructor(private readonly page: Page) {
    this.username_input = page.locator('REPLACE_WITH_USERNAME_SELECTOR');
    this.password_input = page.locator('REPLACE_WITH_PASSWORD_SELECTOR');
    this.login_button = page.locator('REPLACE_WITH_LOGIN_BUTTON_SELECTOR');
    this.authenticated_page_marker = page.locator('REPLACE_WITH_AUTHENTICATED_PAGE_SELECTOR');
    this.error_message = page.locator('REPLACE_WITH_ERROR_SELECTOR');
  }

  async navigate() {
    await this.page.goto(process.env.BASE_URL!);
  }

  async enterUsernameInInput(username: string) {
    await this.username_input.fill(username);
  }

  async enterPasswordInInput(password: string) {
    await this.password_input.fill(password);
  }

  async clickOnLogin() {
    await this.login_button.click();
  }

  getAuthenticatedPageMarker(): Locator {
    return this.authenticated_page_marker;
  }

  getErrorMessage(): Locator {
    return this.error_message;
  }
}
```

### 11. Create `src/steps/loginSteps.ts`

Follow the sequence: imports, BDD initialization, then Given/When/Then implementations in feature order. Intentionally instantiate `LoginPage` in each step to demonstrate the problem addressed in Phase 3.

```typescript
import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { LoginPage } from '../pages/LoginPage';

const { Given, When, Then } = createBdd();

Given('user navigates to login page', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();
});

When('user enters valid username and password', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const username = process.env.LOGIN_USERNAME;
  const password = process.env.LOGIN_PASSWORD;
  if (!username || !password) {
    throw new Error('Set LOGIN_USERNAME and LOGIN_PASSWORD in .env');
  }
  await loginPage.enterUsernameInInput(username);
  await loginPage.enterPasswordInInput(password);
});

When('user clicks on login button', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.clickOnLogin();
});

Then('user should see the authenticated page', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.getAuthenticatedPageMarker()).toBeVisible();
});
```

### 12. Run and fix

Merge these scripts into the existing `package.json`; preserve dependencies and unrelated fields.

```json
{
  "scripts": {
    "bddgen": "bddgen",
    "test": "bddgen && playwright test",
    "test:smoke": "bddgen && playwright test --grep @smoke",
    "report": "playwright show-report reports/html-report",
    "typecheck": "tsc --noEmit"
  }
}
```

Before execution, verify that `BASE_URL` is a valid absolute URL and credentials are populated, without printing secrets.

```bash
npx tsc --noEmit
npx bddgen
npx playwright test
npx playwright show-report reports/html-report
```

Alternatively, use `npm run typecheck`, `npm test`, and `npm run report`. Report viewing starts a server; run it interactively or separately rather than blocking subsequent work.

The configured browser is headed. If the execution environment lacks a display, report the limitation and request approval for a temporary headless execution override; preserve the original configuration. If browser installation or network access fails, report the blocker.

### 13. Identify the problem and define the solution

The scenario creates four `LoginPage` instances, each wrapping the same scenario-scoped Playwright `page`. This does not create four browser pages, and is primarily a maintainability issue rather than a major performance issue.

- Repeated object creation and locator initialization.
- Object lifecycle management is scattered across steps.
- Duplicated initialization code grows as more page objects are added.

**Solution:** Use a custom test-scoped Playwright fixture to initialize `LoginPage` once per scenario when requested, and inject it into matching steps. Preserve scenario isolation and avoid global singleton objects.

### Phase 2 checkpoint

- TypeScript validation succeeds.
- BDD generation succeeds with no undefined or ambiguous steps.
- Exactly one intended login scenario is discovered and passes in Chromium.
- HTML report is generated under `reports/html-report/`.
- Explain the repeated object creation problem before proceeding.
- Report actual results and wait for approval.

---

## Phase 3 — Solution: Creating Fixtures

### 14. Create `src/config/fixtures.ts`

A custom fixture extends the BDD-compatible Playwright test object. It manages page object initialization and provides the same `LoginPage` instance to all requesting steps within a scenario.

```typescript
import { test as base, createBdd } from 'playwright-bdd';
import { LoginPage } from '../pages/LoginPage';

type MyFixtures = {
  loginPage: LoginPage;
};

export const test = base.extend<MyFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
});

export const { Given, When, Then } = createBdd(test);
```

### 15. Rearrange the existing code

Update only the BDD configuration block in `playwright.config.ts`. Include the fixture file in discovery so playwright-bdd can locate the exported custom test object.

```typescript
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: [
    'src/steps/**/*.ts',
    'src/config/fixtures.ts',
  ],
});
```

Replace `src/steps/loginSteps.ts` with:

```typescript
import { expect } from '@playwright/test';
import { Given, When, Then } from '../config/fixtures';

Given('user navigates to login page', async ({ loginPage }) => {
  await loginPage.navigate();
});

When('user enters valid username and password', async ({ loginPage }) => {
  const username = process.env.LOGIN_USERNAME;
  const password = process.env.LOGIN_PASSWORD;
  if (!username || !password) {
    throw new Error('Set LOGIN_USERNAME and LOGIN_PASSWORD in .env');
  }
  await loginPage.enterUsernameInInput(username);
  await loginPage.enterPasswordInInput(password);
});

When('user clicks on login button', async ({ loginPage }) => {
  await loginPage.clickOnLogin();
});

Then('user should see the authenticated page', async ({ loginPage }) => {
  await expect(loginPage.getAuthenticatedPageMarker()).toBeVisible();
});
```

Do not change `LoginPage.ts`, `login.feature`, or the existing package scripts. Keep the VS Code glue setting unchanged unless the extension requires additional configuration; runtime discovery is separate.

### 16. Run and fix

```bash
npm run typecheck
npm test
npm run report
```

Verify that generated tests use the custom test object. If fixture discovery fails, inspect the installed playwright-bdd version and its supported configuration; apply only a necessary, documented compatibility correction. Do not edit generated test files manually.

### Phase 3 checkpoint — Roadmap 1 completion

- TypeScript validation and BDD generation succeed.
- The same login scenario passes after refactoring.
- `new LoginPage(page)` exists only in the custom fixture, not in step definitions.
- The fixture is test-scoped; no global shared page objects are introduced.
- HTML report is generated and credentials/generated artifacts remain ignored by Git.
- Summarize files changed, commands executed, test results, deviations, and unresolved issues.
- Stop and wait for Roadmap 2. Do not invent additional phases.

## Reference decisions and limitations

The original notes are retained except for necessary consistency corrections: use `src/steps/` throughout, align the Given step text, read `BASE_URL` from `.env`, specify the custom HTML report path, correct folder comments and numbering, and include the fixture in BDD discovery in Phase 3. Added `.env.example`, npm scripts, type-checking and explicit phase gates. The TypeScript configuration and POM formatting are preserved; website-specific selectors, navigation and the success assertion are generalized. The full login URL is used for navigation to support applications with a login path. Application-specific locators must be verified in Phase 2. This document is an implementation specification, not evidence of a tested framework; dependency compatibility, application availability, and actual execution must be verified by Codex in the target workspace.
