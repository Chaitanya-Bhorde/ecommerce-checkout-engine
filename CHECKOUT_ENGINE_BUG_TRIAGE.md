
# E-Commerce Checkout Engine – Bug Triage Report (Phase 2)

**Date:** 2026-11-02
**Source:** CHECKOUT_ENGINE_FUNCTIONAL_AUDIT.md
**Rules:** Analysis and prioritization only. No source code, configuration, database records, or tests were modified.

## 1. Method
Each finding from the functional audit was re-examined against the source code, routes, middleware, and tests. Classification options: Confirmed, Potential, False positive, Requires manual verification. Severity: Critical / High / Medium / Low.

---

## 2. Bug Triage (5 bugs)

### Bug #1 – Chat widget Socket.io authentication is broken
- **Classification:** Confirmed bug (functional failure).
- **Severity:** High.
- **Impact:** Chat feature entirely unusable for authenticated users; socket never connects. No data breach because connection is rejected, but core advertised feature is dead.
- **Files / functions / routes:**
  - `client/src/components/ChatWidget/ChatWidget.jsx` (reads `localStorage.getItem('token')`, passes `auth: { token }`).
  - `client/src/contexts/AuthContext.jsx` (never stores token; auth via httpOnly cookie).
  - `src/services/socketService.js` (`io.use` middleware reads `socket.handshake.auth.token`).
- **Repro steps:** 1) Register/login. 2) Open chat widget. 3) Observe `connect_error` / "Authentication error"; no messages exchanged.
- **Dependencies:** Blocks any socket-based feature (including Bug #2 order tracking). Related to JWT cookie security model.
- **Recommended fix order:** After Bug #3/#4; requires auth-model decision (cookie vs token).

### Bug #2 – "Real-time order tracking" not implemented via Socket.io
- **Classification:** Confirmed feature gap (not a code crash).
- **Severity:** Medium.
- **Impact:** Order status updates are not pushed; users must refresh. Contradicts documented real-time capability but does not corrupt data.
- **Files / functions / routes:**
  - `src/controllers/orderController.js` (`updateOrderStatus` – no emission).
  - `src/services/socketService.js` (no order events/rooms).
  - `client/src/pages/Orders.jsx`, `client/src/pages/OrderConfirmation.jsx` (no listeners).
- **Repro steps:** 1) Create order. 2) Admin calls `PUT /api/admin/orders/:id/status`. 3) Customer page remains stale until refresh.
- **Dependencies:** Depends on Bug #1 fix (working authenticated socket) for secure per-user rooms.
- **Recommended fix order:** Last (feature work after socket auth).

### Bug #3 – Reset-password token exposed in API response (non-production)
- **Classification:** Confirmed security issue (conditional on NODE_ENV).
- **Severity:** Medium (High if NODE_ENV misconfigured in production).
- **Impact:** Anyone calling `/api/auth/forgot-password` in a non-production NODE_ENV receives a valid reset token, allowing account takeover if the environment flag is wrong.
- **Files / functions / routes:**
  - `src/controllers/passwordController.js` (`forgotPassword`, lines 66-70: `if (process.env.NODE_ENV === 'development')` returns `resetToken`).
  - `src/routes/authRoutes.js` (`POST /api/auth/forgot-password`).
  - `client/src/pages/ForgotPassword.jsx` (consumes `res.data.resetToken` when `devOnly`).
- **Repro steps:** 1) `NODE_ENV=development`. 2) POST `/api/auth/forgot-password` with a registered email. 3) Response contains `resetToken` and `devOnly: true`.
- **Dependencies:** Frontend dev UX depends on this token; removing it needs an alternative dev delivery mechanism (logging).
- **Recommended fix order:** First (small, high value, low risk).

### Bug #4 – Webhook background processing swallows errors
- **Classification:** Confirmed reliability issue.
- **Severity:** Medium.
- **Impact:** If DB write fails after 200 ACK, Razorpay will not retry; order can remain unconfirmed with no automatic recovery. Financial reconciliation gap.
- **Files / functions / routes:**
  - `src/controllers/webhookController.js` (`handleRazorpayWebhook`: `res.status(200)` then `setImmediate`).
  - `src/config/razorpay.js` (`verifyWebhookSignature`).
- **Repro steps:** Hard to reproduce without inducing a DB failure; review of control flow confirms 200 before processing.
- **Dependencies:** Interacts with webhook idempotency (already handled via status checks) and payment verification path.
- **Recommended fix order:** After Bug #3; requires design decision (queue vs sync).

### Bug #5 – Cart pending payment amount reconciliation observation
- **Classification:** False positive (no functional defect observed).
- **Severity:** Low.
- **Impact:** None currently; code is internally consistent (paise vs rupees). Flagged only as an observation for future changes.
- **Files / functions / routes:**
  - `src/controllers/paymentController.js` (`createPaymentOrder`, `verifyPayment`).
  - `src/models/Cart.js` (`pendingPayment`).
- **Repro steps:** N/A (verified by `payment.test.js`).
- **Dependencies:** None.
- **Recommended fix order:** No action; revisit if tax/rounding logic changes.
## 3. Security Findings Triage (11)

### SF #1 – JWT in httpOnly cookie
- Classification: Control verified (no issue).
- Severity: N/A (positive control).
- Details: `generateToken.js` sets httpOnly, sameSite strict, secure in production, 7-day maxAge.
- Impact: Protects against XSS token theft. Good.
- Files: `src/utils/generateToken.js`, `src/middleware/authMiddleware.js`.

### SF #2 – Password hashing
- Classification: Control verified (no issue).
- Severity: N/A.
- Details: bcrypt with 10 salt rounds; `select: false` on password field; `comparePassword` method.
- Files: `src/models/User.js`.

### SF #3 – Rate limiting
- Classification: Control verified (no issue in production; disabled in tests by design).
- Severity: Low (operational note).
- Details: Auth limiter 50/15min, general 300/15min; `RATE_LIMIT_ENABLED=false` only in jest setup.
- Files: `src/app.js`.

### SF #4 – Webhook signature verification
- Classification: Control verified (no issue).
- Severity: N/A.
- Details: HMAC SHA-256 using `RAZORPAY_WEBHOOK_SECRET`; raw body preserved; invalid signature -> 400.
- Files: `src/controllers/webhookController.js`, `src/config/razorpay.js` (`verifyWebhookSignature`).

### SF #5 – Payment signature verification
- Classification: Control verified (no issue).
- Severity: N/A.
- Details: HMAC SHA-256 using `RAZORPAY_KEY_SECRET`; invalid -> 400; tampered payload rejected.
- Files: `src/config/razorpay.js` (`verifyPaymentSignature`), `src/controllers/paymentController.js`.

### SF #6 – Server-side amount calculation
- Classification: Control verified (no issue).
- Severity: N/A.
- Details: Amount computed from cart/products; reconciled against Razorpay-fetched payment and recompute drift guard.
- Files: `src/controllers/paymentController.js`.

### SF #7 – Idempotency keys scoped per user
- Classification: Control verified (no issue).
- Severity: N/A.
- Details: Cross-user reuse -> 409; same key + different payload -> 409; concurrent settle once.
- Files: `src/middleware/idempotencyMiddleware.js`, `src/models/Idempotency.js`.

### SF #8 – CORS allows requests with no Origin
- Classification: Potential issue (Low).
- Severity: Low.
- Impact: Requests without Origin (curl/server-to-server) are allowed; combined with cookie auth could enable CSRF in legacy browsers, though `sameSite: strict` mitigates modern browsers.
- Files: `src/app.js` (corsOptions origin function).
- Repro: Send authenticated request with no Origin header from a different site context; cookie may still be attached in older browsers.
- Dependencies: Related to SF #11 (CSRF).

### SF #9 – Error responses expose error.message
- Classification: Potential issue (Low).
- Severity: Low.
- Impact: Stack/DB error details may leak to clients in production, aiding attackers.
- Files: Multiple controllers (auth, cart, order, payment, etc.) returning `res.status(500).json({ message: error.message })`.
- Repro: Trigger a server error (e.g., invalid ObjectId) and inspect response.

### SF #10 – Reset token exposure in dev (duplicate of Bug #3)
- Classification: Confirmed (Medium).
- Severity: Medium.
- Impact: Account takeover if NODE_ENV misconfigured.
- Files: `src/controllers/passwordController.js`, `client/src/pages/ForgotPassword.jsx`.

### SF #11 – No CSRF token beyond SameSite cookie
- Classification: Potential issue (Low).
- Severity: Low.
- Impact: Relies solely on SameSite=strict; acceptable for modern browsers but a defense-in-depth gap.
- Files: `src/app.js`, `src/utils/generateToken.js`.
- Dependencies: Related to SF #8.

## 4. Cross-cutting Dependencies
- Bug #1 (socket auth) gates Bug #2 (order tracking) and any future real-time feature.
- Bug #3 and SF #10 are the same issue; fix once.
- SF #8 and SF #11 are related CSRF/CORS hardening items.
- Bug #4 (webhook reliability) is independent but touches payment reconciliation; keep idempotency tests in place.
- Bug #5 requires no action.

## 5. Items Requiring Manual Verification
- Real Razorpay network calls (blocked in audit; only mocked).
- Browser console errors and responsive layout (no browser automation).
- Chat LLM round-trip (depends on Groq/OpenAI availability).
- Socket multi-client concurrency and unauthorized room access (not implemented/tested).
- Production NODE_ENV configuration and actual cookie secure flag in deployment.

## 6. Prioritized Remediation Roadmap (safest order)
1. Bug #3 / SF #10 – Remove reset-token from response (Low risk; add dev logging alternative).
2. SF #9 – Sanitize 500 error messages (Low risk; keep detailed logs server-side).
3. SF #8 & SF #11 – Review CORS Origin policy and consider CSRF defense-in-depth (Config-level; test auth flows).
4. Bug #4 – Webhook reliability (Medium risk; design queue/retry; keep idempotency).
5. Bug #1 – Socket authentication via cookie/token endpoint (Medium risk; update client + server; add tests).
6. Bug #2 – Real-time order tracking (Feature work; depends on #5).
7. Bug #5 – No action.

*End of triage. No source code was modified.*

