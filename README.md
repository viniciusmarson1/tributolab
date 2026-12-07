# TributoLab

[![CI](https://github.com/viniciusmarson1/tributolab/actions/workflows/ci.yml/badge.svg)](https://github.com/viniciusmarson1/tributolab/actions/workflows/ci.yml)

TributoLab is an open-source QA Automation platform for Brazilian tax-reform systems. It validates the public [Receita Federal Regular Regime Calculator](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular) as its primary system under test (SUT), with contract, regression, and scenario-based API testing.

> **QA platform, not a competing tax calculator.** The retained direct-rate engine is an educational test-control component. TributoLab does not claim to implement or replace official fiscal assessment rules.

## Architecture

```text
                       PRIMARY QA TARGET
Playwright scenarios --> official-calculator adapter --> Receita Federal SUT
        |                         |                         `-- official IBS/CBS contracts
        |                         `-- regression baseline
        `-- HTML report

                    INDEPENDENT TEST CONTROL
TributoLab API --> educational tax engine --> deterministic calculation checks
```

The Receita Federal calculator is the primary target of the QA suite. The TributoLab API and direct-rate engine are deliberately retained as an independent educational control; they do not reproduce or compete with the official calculator.

- `src/tax-engine`: pure, framework-independent calculation engine.
- `src/tax-calculation`: REST contract, validation, and application service.
- `src/tax-rules`: versioned metadata for the active educational rule.
- `src/official-calculator`: HTTP adapter and selective regression-difference utility for the official SUT.
- `tests`: Playwright unit and API tests, plus reusable JSON fixtures.

### Test automation structure

- `tests/api`, `tests/sut`, and `tests/unit`: readable business scenarios and assertions only.
- `tests/support/api-clients`: Playwright HTTP clients for the TributoLab API and documented Receita Federal SUT endpoints.
- `tests/support/fixtures` and `tests/fixtures`: fixture loading and versioned scenario data.
- `tests/support/builders`: immutable payload preparation when a scenario varies from a fixture baseline.
- `tests/support/assertions`: reusable API-contract assertions.
- `src/common/config` and `playwright*.config.ts`: configuration and environment boundaries.

There are no Page Objects because the current scope automates HTTP APIs, not browser interfaces. If a graphical interface is added later, its Page Objects will live separately from API clients.

## Technology

Node.js, TypeScript, NestJS, Swagger/OpenAPI, Playwright, PostgreSQL (container prepared for future persistence), Docker Compose, GitHub Actions, ESLint, and Prettier.

## Quick start

Prerequisites: Node.js 22+ and npm. Copy the environment template if you want to change local defaults; `.env` is optional for the independent API suite.

```bash
npm ci
npm run start:dev
```

To customize the local configuration, create `.env` from the template; it is never committed:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env`.

The API listens at `http://localhost:3000`. Swagger is available at `http://localhost:3000/api/docs`.

For a containerized local API and PostgreSQL:

```bash
docker compose up --build
```

The bundled database uses PostgreSQL's `trust` mode only inside the local Compose network. Do not use that configuration in a deployed environment.

## API example

```bash
curl -X POST http://localhost:3000/api/v1/tax-calculations \
  -H "Content-Type: application/json" \
  -d "{\"operationDate\":\"2026-01-15\",\"operationValueInCents\":100000,\"ibsRateBasisPoints\":10,\"cbsRateBasisPoints\":90}"
```

```json
{
  "calculationBaseInCents": 100000,
  "ibsAmountInCents": 100,
  "cbsAmountInCents": 900,
  "totalTaxesInCents": 1000,
  "totalOperationAmountInCents": 101000,
  "ruleVersion": "direct-rate-educational-v1",
  "disclaimer": "Educational simulation only; not an official fiscal assessment."
}
```

`10` basis points means `0.1%`; `90` means `0.9%`. Thus, for R$ 1,000.00, the example produces R$ 1.00 IBS, R$ 9.00 CBS, R$ 10.00 in taxes, and R$ 1,010.00 total.

## Financial precision and rule versioning

Amounts are integer cents. The engine calculates intermediary values with `bigint`, never binary floating point. Fractions of a cent are rounded using **half up**: a half-cent rounds upward. The returned rule version is `direct-rate-educational-v1`; its technical scope and disclaimer are in [the Portuguese tax-reform context](docs/tax-reform-context.pt-BR.md).

## Quality commands

```bash
npm run format       # validates Prettier
npm run lint         # runs ESLint
npm run build        # compiles the API
npm test             # unit and API suites
npm run test:unit    # pure unit suite; does not start the API
npm run test:coverage
```

The Playwright suite includes unit, API, contract, official-SUT integration, regression, invalid-input, boundary, financial-rounding, and deterministic-invariant coverage. It has no fixed sleeps and Playwright retries are fixed at zero. CI executes formatting, linting, build, tests, coverage, and uploads the test reports on pushes and pull requests. See [the test strategy](docs/test-strategy.md).

## Official calculator as SUT

The Receita Federal calculator is a separate application and must be running before its integration suite can execute. The instructions below are the recommended **Windows + PowerShell** workflow.

### 1. Install prerequisites

Install Node.js 22+ for TributoLab, Git, and **JDK 25** for the official calculator. The following installs Eclipse Temurin JDK 25 with WinGet:

```powershell
winget install EclipseAdoptium.Temurin.25.JDK
```

Close and reopen PowerShell after installation, then confirm:

```powershell
java -version
javac -version
```

Both commands must report Java 25. If PowerShell blocks `npm.ps1` or `npx.ps1`, use the `.cmd` commands shown below. They do not require an execution-policy change.

### 2. Clone and prepare the official SUT

Run these commands once. The Flyway migration creates the SQLite database required by the official application's `offline` profile.

```powershell
# Choose any local folder where you keep source code.
cd C:\Projects
git clone https://github.com/ReceitaFederal/calculadora-rtc-regime-regular.git
cd calculadora-rtc-regime-regular

New-Item -ItemType Directory -Force calculadora\db
.\mvnw.cmd flyway:migrate "-Dflyway.configFiles=flyway\flyway-pro.conf" --batch-mode --errors
```

`C:\Projects` is only an example; use any local development directory. If the repository was already cloned, start from its existing folder and run only the migration command when its database needs to be rebuilt.

### 3. Start the official calculator

Keep this terminal open while testing:

```powershell
cd C:\Projects\calculadora-rtc-regime-regular
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=offline"
```

Wait until the application has started, then verify its Swagger UI at [http://localhost:8080/api/swagger-ui.html](http://localhost:8080/api/swagger-ui.html).

Stop the SUT later with `Ctrl+C` in this terminal.

### 4. Run TributoLab against the SUT

Open a **second** PowerShell terminal and run:

```powershell
cd C:\Projects\tributolab
$env:RFB_CALCULATOR_BASE_URL = 'http://localhost:8080/api/calculadora'
npm.cmd run test:sut
```

Expected result:

```text
7 passed
```

The suite checks documented regular-regime and observability behavior, a `REG-011` error lookup, CBS/IBS classifications, NCM selective-tax metadata, and the 2027 unified-base example. It compares selected observability fields with a committed regression baseline.

### 5. View the HTML test report

After the test finishes, still in the TributoLab terminal:

```powershell
npx.cmd playwright show-report
```

Open the address shown in the terminal, usually [http://localhost:9323](http://localhost:9323).

### What a real SUT run looks like

The committed report capture below was generated from a real local run of the official calculator. It shows the seven SUT checks passing: observability, complete-operation rejection, error lookup, CBS/IBS classifications, a negative contract case, NCM selective-tax metadata, and unified-base calculation.

![Playwright HTML report showing seven passing Receita Federal SUT tests](docs/assets/playwright-sut-report.png)

### Two-minute interview demo

1. Start the official calculator using step 3 above.
2. In a second terminal, set `RFB_CALCULATOR_BASE_URL` and run `npm.cmd run test:sut`.
3. Show the `7 passed` result.
4. Run `npx.cmd playwright show-report` and open the HTML report.
5. Open an individual test to show the request to `/api/calculadora/...`, response checks, and regression assertions.

### Local-only mode

`npm run test:sut` requires `RFB_CALCULATOR_BASE_URL`. If it is absent or invalid, the command fails before executing tests instead of producing a false green result. The independent TributoLab API, unit, and API tests remain runnable without it:

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:coverage
```

GitHub Actions runs this SUT suite in a dedicated Ubuntu job: it installs Java 25, pins the Receita Federal calculator to release `1.7.3`, generates its SQLite database, starts the offline profile, and uploads its Playwright report and SUT log as CI artifacts.

See [the integration guide](docs/official-calculator-integration.pt-BR.md) for baseline governance and version comparisons.

## Environment configuration

Configuration lives in environment variables, documented in [`.env.example`](.env.example). The operational defaults are intentionally limited to a safe local experience; invalid configured values always fail during startup.

| Variable                  | Purpose                               | Default                             |
| ------------------------- | ------------------------------------- | ----------------------------------- |
| `PORT`                    | TributoLab API port                   | `3000`                              |
| `TRIBUTOLAB_TEST_PORT`    | Dedicated port used by API tests      | `3101`                              |
| `TRIBUTOLAB_API_BASE_URL` | API-test target URL                   | Derived from `TRIBUTOLAB_TEST_PORT` |
| `PLAYWRIGHT_TIMEOUT_MS`   | Per-test Playwright timeout           | `30000`                             |
| `RFB_CALCULATOR_BASE_URL` | Official Receita Federal SUT base URL | Required for `npm run test:sut`     |

The `RFB_CALCULATOR_BASE_URL` must use the documented calculator base path, for example `http://127.0.0.1:8080/api/calculadora`. It is not configured for ordinary unit/API tests.

## Roadmap

- [x] Educational direct IBS/CBS calculation engine retained as a test control
- [x] Official Receita Federal SUT adapter and scenario-based API regression suite
- [x] Validated TributoLab REST API and Swagger documentation
- [x] Playwright HTML reports and GitHub Actions CI
- [x] Run the official SUT in a dedicated CI environment with Java 25 and Flyway
- [ ] Capture approved baselines for each official-calculator release
- [ ] PostgreSQL persistence and calculation audit trail for test executions

## License

MIT. See [LICENSE](LICENSE).
