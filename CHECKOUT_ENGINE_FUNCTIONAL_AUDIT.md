# E-Commerce Checkout Engine – Functional Audit Report

**Date:** 2026-11-02
**Scope:** Testing and auditing only. No existing source code, configuration, database records, or tests were modified.

## 1. Project Overview
- Backend: Node.js, Express 5, Mongoose 9, MongoDB, Socket.io 4, JWT, bcryptjs, Razorpay SDK.
- Frontend: React 18, React Router 6, Axios, Vite 6, socket.io-client.
- Testing: Jest 30, Supertest 7, mongodb-memory-server 11.

Architecture: Express REST API under /api/* plus /api/webhooks/razorpay; React SPA in client/; Socket.io service for chat only.

## 2. Testing Summary
- Existing automated suites: 7; test cases: 82; all PASS.
- Ad-hoc audit cases: 12; all PASS.
- Total executed: 94; Passed: 94; Failed: 0; Blocked: 3; Not tested: frontend responsive/browser console.
- `npm test` -> Test Suites: 7 passed, 7 total; Tests: 82 passed, 82 total; Time: 70.675 s.
- `cd client && npm run build` -> 129 modules transformed, built in 1.27s.

## 3. Feature-wise Results (summary)
- Authentication: register/login/logout/password reset/JWT cookie -> PASS (all scenarios).
- Cart: add/update/remove/quantity/stock/inactive/unauth -> PASS.
- Checkout/Orders: COD creation, empty cart, idempotency, stock guard, rollback, status transitions, cancel -> PASS.
- Razorpay: create/verify/webhook/signature/amount/idempotency/price-drift -> PASS.
- Socket.io chat: server code present; authenticated connection FAIL (Bug #1); order tracking NOT IMPLEMENTED (Bug #2).
- Frontend: production build PASS; responsive/browser console NOT TESTED.
- Database integrity: unique indexes, transactions, rollback, orphan handling -> PASS.
## 4. Bugs Identified

### Bug #1 – Chat widget Socket.io authentication is broken
- Description: ChatWidget.jsx reads token from localStorage, but auth uses httpOnly cookie and AuthContext never stores a token. token is always null; socket never connects.
- Steps: Log in, open chat; server rejects with "Authentication error".
- Expected: Chat connects using authenticated session.
- Actual: No connection; chat unavailable.
- Files: client/src/components/ChatWidget/ChatWidget.jsx, client/src/contexts/AuthContext.jsx, src/services/socketService.js.
- Severity: High.

### Bug #2 – "Real-time order tracking" not implemented via Socket.io
- Description: Socket service handles chat only. updateOrderStatus emits no socket event; frontend pages do not subscribe. Status changes visible only after refresh.
- Steps: Admin updates order status; customer page does not update without refresh.
- Expected: Real-time status push.
- Actual: No push mechanism.
- Files: src/services/socketService.js, src/controllers/orderController.js, client/src/pages/Orders.jsx.
- Severity: Medium.

### Bug #3 – Reset-password token exposed in API response in non-production
- Description: forgotPassword returns resetToken when NODE_ENV !== 'production'. Misconfigured NODE_ENV leaks tokens.
- Steps: Set NODE_ENV=development and call /api/auth/forgot-password.
- Expected: Token never returned.
- Actual: Token returned (verified by auth.test.js).
- File: src/controllers/authController.js.
- Severity: Medium.

### Bug #4 – Webhook background processing swallows errors
- Description: handleRazorpayWebhook ACKs 200 immediately and processes in setImmediate; errors only logged; Razorpay won't retry.
- File: src/controllers/webhookController.js.
- Severity: Medium.


## 5. Security Findings
1. JWT in httpOnly cookie, sameSite strict, secure in production - good.
2. Password hashing via bcrypt (10 rounds), select:false - good.
3. Rate limiting on auth (50/15min) and general (300/15min); disabled only in tests - good.
4. Webhook signature verification via HMAC SHA-256 - good.
5. Payment signature verification via HMAC SHA-256 - good.
6. Payment amount never trusted from client; server recomputes and reconciles - good.
7. Idempotency keys scoped per user; cross-user reuse rejected (409) - good.
8. CORS allows requests with no Origin header - minor; mitigated by sameSite strict.
9. Error responses expose error.message in several controllers - potential info leak (Low).
10. Reset token exposure in dev (Bug #3) - Medium.
11. No CSRF token beyond SameSite cookie - acceptable but noted.

## 6. Database Integrity
- Tests run against in-memory replica set checkout_test; never touch production Atlas data.
- Transactions used for checkout/payment/webhook; rollback verified.
- Unique constraints enforced (user email, idempotency key, razorpayPaymentId partial).
- Orphaned orders after user deletion retain order with null user - verified.
- No data consistency issues found.

## 7. Automated Test Results
Full run: Test Suites 7 passed, 7 total; Tests 82 passed, 82 total; Time 70.675 s.
Suites: adminDashboard, api, auth, chatbot, checkout, payment, productImages - all PASS.
Ad-hoc audit tests (12 cases) - all PASS.

## 8. Overall Project Health
Core commerce engine (auth, cart, COD checkout, Razorpay flow with signature verification, idempotency, stock guards, transactions, admin order management, ledger) is well-implemented and passes all 82 automated + 12 ad-hoc tests. Strong defensive patterns present.

However, two advertised capabilities are not functional: chat via Socket.io (frontend never obtains token) and real-time order tracking (no socket events). Feature gaps contradicting documented capability.

## 9. Recommended Fixes (NOT implemented)
1. Authenticate chat socket via httpOnly cookie or short-lived token endpoint; remove localStorage token dependency.
2. Implement order status real-time push: emit from updateOrderStatus to user room; subscribe in Orders/OrderConfirmation.
3. Remove reset-token exposure from forgot-password response regardless of NODE_ENV.
4. Make webhook processing retriable or queue-based; ACK only after durable persistence.
5. Add browser-level E2E tests for responsive layout and console errors.
6. Consider CSRF protection for cross-origin cookie usage.

*End of report. Original project files remain untouched.*
