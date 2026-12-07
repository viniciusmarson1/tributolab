# Test strategy

TributoLab uses deterministic, order-independent tests. Each scenario creates its own input and does not share mutable application state with another scenario.

Scenario IDs such as `TAX-CALC-001`, `API-CALC-NEG-004`, and `RFB-CON-003` are included in Playwright test names, linking the HTML report directly to versioned input and expected-result fixtures.

| Test type | Location | Scope |
| --- | --- | --- |
| Unit | `tests/unit` | Tax engine arithmetic, financial rounding, input limits, deterministic properties, immutable inputs, and regression-difference utility. |
| API | `tests/api` | TributoLab REST response and validation-error contracts, using an isolated API server. |
| Contract / integration | `tests/sut` | Documented endpoints of the official Receita Federal calculator. |
| Regression | `tests/sut/receita-federal-regime-regular.spec.ts` | Selected observability fields compared to a versioned approved baseline. |

## Reliability rules

- Playwright retries are fixed at `0` in every configuration. A failure must be investigated, not retried away.
- Tests do not use fixed sleeps. The local API server is awaited through Playwright's `webServer.url`; the CI SUT job polls its documented Swagger endpoint until it is ready.
- Test fixtures are versioned JSON and builders return fresh payload objects, preventing scenario mutation and execution-order coupling.
- SUT tests require `RFB_CALCULATOR_BASE_URL`; they cannot silently skip when the official calculator is unavailable.
