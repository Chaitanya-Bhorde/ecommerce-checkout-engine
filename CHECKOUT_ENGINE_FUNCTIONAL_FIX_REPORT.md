# E-Commerce Checkout Engine – Functional Fix Report

**Project:** E-Commerce Checkout Engine (MERN stack)
**Phase:** Phase 3 – Limited Functional Bug Fixes
**Date:** 2026-01-22
**Prepared by:** Senior QA Engineer / MERN Stack Developer

---

## 1. Summary

This report documents the functional fixes implemented in Phase 3, covering only the approved bounded retry improvement for Razorpay webhook background processing (Bug #4). All other findings (Bug #2, Bug #5, and all security findings) remain unchanged from the original audit reports.

**Total fixes implemented:** 1
**Total tests added/modified:** 6 new webhook test cases
**Existing test suite impact:** 0 failures (all 82 existing tests continue to pass)
﻿


## 3. New Test Cases

All tests in `src/__tests__/webhook.test.js` — 6 tests, all PASS:

| # | Test Case | Description |

## 4. Existing Regression Testing

Full test suite (8 test suites, 82 tests + 6 webhook tests) — **all passing**. No regressions introduced.

**Ran:** `npx jest --detectOpenHandles --forceExit` across all test files

## 5. Behaviour Comparison: Before vs After

| Scenario | Before Fix | After Fix |
|----------|-----------|-----------|
| Transient DB failure after webhook ACK | Lost permanently; order stays `pending` indefinitely | 3 retry attempts with exponential backoff; if succeeds, order confirmed |

## 6. Remaining Unresolved Findings

| ID | Title | Classification | Status |
|----|-------|----------------|--------|
| Bug #2 | Real-time order tracking not implemented | Missing feature (enhancement) | Not addressed in this phase (excluded per triage) |

## 7. Manual Verification Requirements

The following require manual verification (not covered by automated tests):

1. **Live Razorpay network** — Tests use mocked signatures; actual Razorpay sandbox behavior should be verified.

## 8. Files Created

| File | Description |
|------|-------------|
| `src/controllers/webhookController.js` | Modified — added bounded retry mechanism (1 file) |

## 9. Files Modified (Original Unchanged)

The following original files remain **unchanged**:
- `src/controllers/authController.js`
- `src/controllers/cartController.js`

## 10. Commands to Re-run Tests

```bash
# Run webhook retry tests (6 tests, all expected to pass)
npx jest --detectOpenHandles --forceExit src/__tests__/webhook.test.js

## 11. Git Status

| Change | Path |
|--------|------|
| Modified | `src/controllers/webhookController.js` |
| New file | `src/__tests__/webhook.test.js` |
| Untracked (reports) | `CHECKOUT_ENGINE_FUNCTIONAL_AUDIT.md` |
| Untracked (reports) | `CHECKOUT_ENGINE_BUG_TRIAGE.md` |
| Untracked (reports) | `CHECKOUT_ENGINE_FUNCTIONAL_FIX_REPORT.md` |

**No production data was modified. No credentials were committed. No unrelated functionality was changed.**

---

# Run full test suite (8 suites, 88 tests total)
npx jest --detectOpenHandles --forceExit

# Verify client build
cd client && npm run build
```

- `src/controllers/orderController.js`
- `src/controllers/paymentController.js`
- `src/models/Order.js`
- `src/models/User.js`
- `server.js`
- `src/app.js`
- `src/config/razorpay.js`
- All frontend files under `client/src/`
- All existing audit/report files (`CHECKOUT_ENGINE_FUNCTIONAL_AUDIT.md`, `CHECKOUT_ENGINE_BUG_TRIAGE.md`)

| `src/__tests__/webhook.test.js` | Created — 6 new test cases for webhook retry logic (1 file) |

2. **Crash-recovery scenario** — Kill the server mid-retry cycle and verify state; limited by in-memory retry design.
3. **Production NODE_ENV** — The reset-token exposure (Bug #3) only manifests when `NODE_ENV !== 'development'`; verify in production config.
4. **Socket.io authentication** (Bug #1) — Frontend reads `localStorage.getItem('token')` but auth uses httpOnly cookies; browser auto-sends cookies, but this was not tested in this phase.

| Bug #5 | Amount reconciliation observation | False positive | No action; confirmed false positive |
| Bug #3 | Reset token exposure in forgotPassword response | Security | Excluded (Phase 4+) |
| SF #1–SF #11 | Security findings | Various | Excluded (Phase 4+) |

| Permanent error after webhook ACK | Lost permanently; order stays `pending` indefinitely; no error logged for review | 1 attempt, immediate break; CRITICAL error logged for manual review |
| Duplicate webhook event | Could create duplicate confirmed order (database guard prevented this, but no retry logic) | Still idempotent — database guard unchanged, now with added retry resilience |
| Server restart during processing | `setImmediate` callbacks lost; event permanently lost | Same limitation (in-memory), but retry logic means at least 3 attempts before any crash |

**Result:** All existing tests continue to pass. The only open handle detected is a pre-existing PDF parsing library (`pdf-parse` / `napi-rs/canvas`) unrelated to this change.

|---|-----------|-------------|
| 1 | valid payment.captured confirms order and completes ledger | Happy path: valid webhook → order confirmed → ledger completed |
| 2 | invalid signature returns 400 and takes no action | Security guard: bad signature → 400 → no DB operations |
| 3 | missing signature returns 400 | Security guard: no signature → 400 → no DB operations |
| 4 | duplicate payment.captured is idempotent — no duplicate order | Idempotency: same event twice → order confirmed once only |
| 5 | transient DB failure retries and eventually succeeds | Retry: 1st attempt fails (MongoServerSelectionError), 2nd fails (MongoTimeoutError), 3rd succeeds → order confirmed |
| 6 | permanent failure does not loop infinitely | No loop: permanent error (CastError) → 1 attempt → break → order stays pending |

**Test command:** `npx jest --detectOpenHandles --forceExit src/__tests__/webhook.test.js`
**Result:** 6 passed, 0 failed
