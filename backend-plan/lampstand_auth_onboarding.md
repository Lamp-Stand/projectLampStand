# Auth & Onboarding
**Lampstand Backend Development Plan — Document 5 of 5**
**System:** Auth & Onboarding (AO)
**Version:** 1.0 — Prototype
**Status:** Ready for implementation

---

## 1. Strategic Intent

This system covers everything that happens before a user reaches the Home screen for the first time.

It has two parts that run in sequence:

**Part 1 — Auth (S-01 to S-02):**
Get the user identified. Either create a new account or confirm an existing one. Support email/password, Google OAuth, and Apple Sign In. Keep the experience light and frictionless.

**Part 2 — Onboarding (S-03 to S-04):**
New users only. Help them understand what Lampstand is and ask them one meaningful question — which spiritual season they are in right now. That answer is stored on their profile and used immediately to surface a recommended formation path on the Paths Discovery screen.

Returning users skip onboarding entirely and land on the Home screen.

The auth and onboarding experience sets the emotional tone for the entire product. It must feel calm and purposeful, not like a sign-up form.

---

## 2. User Outcome

**New user flow:**
1. App opens. Splash screen shows for 1.5 seconds.
2. User lands on the Sign In / Sign Up screen.
3. User creates an account via email/password, Google, or Apple.
4. User sees the Welcome Vision screen and the Spiritual Season selector.
5. User selects a season and taps Start My Journey.
6. User lands on the Home screen with no active path.

**Returning user flow:**
1. App opens. Splash screen shows for 1.5 seconds.
2. If the user is still authenticated, they skip to the Home screen immediately.
3. If the session has expired, they land on the Sign In / Sign Up screen, authenticate, and go straight to Home — no onboarding again.

---

## 3. Scope

### Included in Scope

- Email and password sign up and sign in
- Google OAuth sign in
- Apple Sign In
- Password validation (minimum 8 characters)
- Inline field validation for email format and password length
- Forgot password flow (basic — email reset only)
- Storing a user profile record on account creation
- Storing the spiritual season selected during onboarding
- Flagging whether a user has completed onboarding so they never see it again
- Returning the correct post-auth destination (onboarding vs Home) based on onboarding status
- Session persistence so returning users skip straight to Home
- Basic email format validation

### Explicitly Out of Scope

- Account deletion
- Email address changes after sign up
- Password change after sign in (beyond the forgot password flow)
- Phone number sign in
- Two-factor authentication
- Admin user roles (relevant for a future admin system)
- Any profile customization beyond name and spiritual season

---

## 4. Core Entities

### Entity: user

**Purpose:**
The central user record. Created once when an account is first made. Everything else in the product links to this record via userId.

**Fields:**
- `userId` — unique ID. This is the primary key used across all other systems.
- `email` — lowercase, trimmed. Unique across all users.
- `displayName` — taken from the name field on sign up, or pulled from the OAuth provider on first login.
- `authProvider` — one of: `email`, `google`, `apple`. Records which method was used to create the account.
- `hasCompletedOnboarding` — boolean. `false` on creation. Set to `true` when the user completes S-04 and taps Start My Journey.
- `spiritualSeason` — the season selected in onboarding. One of the six defined season values. Null until onboarding is completed.
- `region` — derived from device locale or IP at sign-up time. Stored as a two-letter country code (e.g. `NG`, `US`). Used by the Donations system to show the correct default currency.
- `createdAt`
- `lastActiveAt` — updated on each authenticated session

**Relationships:**
- has many `userPaths` (FPE)
- has many `userSessionCompletions` (FPE)
- has many `pathInterestTaps` (PDS)
- has many `sessionPulses` (SF)
- has many `pathDebriefs` (SF)
- has many `donations` (DON)

---

### Entity: passwordCredential

**Purpose:**
Stores the hashed password for users who signed up with email and password. Kept separate from the main user record so OAuth users have no password record at all.

**Fields:**
- `credentialId`
- `userId`
- `hashedPassword` — bcrypt hash. Never stored in plain text.
- `createdAt`
- `updatedAt` — written when a password reset completes

---

### Entity: passwordResetToken

**Purpose:**
A short-lived token sent to the user's email for password reset. Used once then invalidated.

**Fields:**
- `tokenId`
- `userId`
- `token` — random secure string
- `expiresAt` — 1 hour from creation
- `usedAt` — null until the token is used. Set to current timestamp on use.

---

## 5. Spiritual Season Values

The six season options shown on S-04 map to these stored values:

| Screen label | Stored value |
|---|---|
| Feeling uncertain about the future | `uncertain_future` |
| Living under pressure or stress | `pressure_stress` |
| Struggling to trust God | `struggling_to_trust` |
| Waiting for something that hasn't come | `waiting` |
| Feeling distant from God | `distant_from_god` |
| None of these feel quite right | `none` |

The `none` value results in no recommended path being shown on S-06. The user sees the full browse experience without a Recommended for You section.

---

## 6. Auth Methods

### Email and Password

**Sign up:**
1. User enters email and password.
2. Backend checks if the email is already registered.
3. If not registered: create a `user` record with `authProvider: email`, create a `passwordCredential` record with the bcrypt-hashed password.
4. Return a session token.
5. Frontend routes to S-03 onboarding.

**Sign in:**
1. User enters email and password.
2. Backend looks up the user by email.
3. Compares submitted password against the stored bcrypt hash.
4. If match: update `lastActiveAt`, return a session token.
5. Frontend checks `hasCompletedOnboarding`. Routes to S-03 if false, S-05 if true.

---

### Google OAuth

**Flow:**
1. User taps the Google Sign In button on S-02.
2. Frontend initiates Google OAuth using the Google Identity SDK.
3. Google returns an ID token to the frontend.
4. Frontend sends the ID token to the backend.
5. Backend verifies the ID token with Google's public keys.
6. Backend extracts email, name, and Google user ID from the verified token.
7. If no user record exists for that email: create a new `user` record with `authProvider: google`. No `passwordCredential` record is created.
8. If a user record already exists for that email: return the existing user session.
9. Return a session token.
10. Frontend routes to S-03 (new user) or S-05 (returning user) based on `hasCompletedOnboarding`.

**Google branding requirement:**
The Google Sign In button must follow Google's branding guidelines exactly. The backend has no control over this — it is a frontend responsibility — but it is noted here for completeness.

---

### Apple Sign In

**Flow:**
1. User taps the Apple Sign In button on S-02.
2. Frontend initiates Apple Sign In using Apple's authentication services.
3. Apple returns an identity token (JWT) to the frontend.
4. Frontend sends the identity token to the backend.
5. Backend verifies the token with Apple's public keys.
6. Backend extracts email and Apple user ID.
7. Important: Apple only provides the user's email on the **first** sign in. For subsequent sign-ins, Apple provides the user ID only. The backend must store the Apple user ID at first sign-in to identify the user on return.
8. If no user record exists: create a new `user` record with `authProvider: apple`. Store the Apple user ID for future identification.
9. If a user exists: return their existing session.
10. Return a session token.
11. Frontend routes based on `hasCompletedOnboarding`.

**Apple branding requirement:**
The Apple Sign In button must follow Apple's Human Interface Guidelines. Frontend responsibility.

---

### Forgot Password

**Flow:**
1. User taps Forgot Password on S-02 (shown only when a recognised email is entered).
2. Backend receives the email address.
3. If the email is registered with `authProvider: email`: create a `passwordResetToken` record and send the reset link to the email.
4. If the email is not registered or is an OAuth account: return the same success response regardless — never confirm or deny account existence to prevent enumeration attacks.
5. User clicks the link in the email. The link contains the token.
6. Backend validates the token: it must exist, not be used, and not be expired.
7. User submits a new password.
8. Backend hashes the new password, updates `passwordCredential.hashedPassword`, sets `passwordResetToken.usedAt`.
9. Return a session token. User is now logged in.

---

## 7. Session Management

**Session token:**
Use a signed JWT. The token contains `userId` and `expiresAt`. Signed with a secret key stored as an environment variable.

**Token lifetime:**
30 days for the prototype. Long-lived sessions are appropriate for a formation app where the user returns daily.

**Persistence:**
The frontend stores the token in secure storage. On app open, if a valid non-expired token exists, the user is taken straight to S-05 Home. No re-authentication required.

**Session expiry:**
If the token has expired, the user lands on S-02 and must sign in again. Their onboarding status, spiritual season, and all progress data are preserved.

**Token refresh:**
Not implemented in the prototype. The 30-day lifetime is long enough that most prototype users will never hit expiry during the research period.

---

## 8. State Machine

### Auth States

| State | Meaning |
|---|---|
| `unauthenticated` | No valid session token. User lands on S-01 → S-02. |
| `authenticated_new` | Valid session exists but `hasCompletedOnboarding: false`. User routes to S-03. |
| `authenticated_returning` | Valid session exists and `hasCompletedOnboarding: true`. User routes to S-05 Home. |

### Onboarding Transitions

```
Account created (any auth method)
        ↓
hasCompletedOnboarding: false
        ↓
S-03 Welcome Vision Screen
        ↓
S-04 Select Spiritual Season Screen
        ↓
User selects a season and taps Start My Journey
        ↓
Backend: completeOnboarding(userId, spiritualSeason)
  - Sets hasCompletedOnboarding: true
  - Writes spiritualSeason to user record
        ↓
Frontend routes to S-05 Home
        ↓
hasCompletedOnboarding: true for all future sessions
```

The onboarding cannot be skipped in the prototype. There is no back button on S-03 or S-04.

---

## 9. Business Rules

1. Email addresses are stored in lowercase and trimmed of whitespace. Two accounts cannot share the same email regardless of case.
2. Passwords must be at least 8 characters. The backend enforces this — the frontend also validates it but the backend is the source of enforcement.
3. Passwords are always stored as bcrypt hashes. Plain text passwords must never be stored, logged, or returned in any response.
4. Google and Apple users do not have a `passwordCredential` record. The forgot password flow must reject requests for OAuth accounts silently.
5. `hasCompletedOnboarding` can only move from `false` to `true`. It is never reset unless explicitly designed for (e.g. a hypothetical account reset feature — not in scope).
6. `spiritualSeason` is set once during onboarding. It is stored permanently and used by both the Paths Discovery system (for the Recommended for You section) and the Session Feedback and Donations systems (for analytics cross-referencing). It does not change unless a future "update your season" feature is added.
7. A user who signs in with a different method than they originally used (e.g. email first, then Google with the same email) should be identified as the same user by email. The backend should detect the email match and return the existing account rather than creating a duplicate. The `authProvider` field records the original sign-up method and is not overwritten.
8. Forgot password reset tokens expire in 1 hour and can only be used once.
9. Onboarding cannot be skipped in the prototype.

### Validation Rules

1. Email must pass basic format validation (contains `@`, has a domain).
2. Password must be at least 8 characters.
3. `spiritualSeason` on `completeOnboarding` must be one of the six valid season values.
4. Google ID tokens must be verified with Google before a session is created.
5. Apple identity tokens must be verified with Apple before a session is created.
6. Password reset tokens must be checked for: existence, not yet used, not yet expired.

---

## 10. Backend vs. Frontend Responsibilities

### Backend is responsible for:
- Checking email uniqueness on sign up
- Hashing passwords with bcrypt before storing
- Verifying Google ID tokens with Google
- Verifying Apple identity tokens with Apple
- Generating and signing session JWTs
- Creating user records on first sign-in via any method
- Running the forgot password flow and token lifecycle
- Writing `spiritualSeason` and `hasCompletedOnboarding` when onboarding is complete
- Detecting email collisions across auth methods

### Frontend is responsible for:
- Showing inline field validation errors (email format, password length)
- Rendering the Google Sign In button to Google's exact spec
- Rendering the Apple Sign In button to Apple's exact spec
- Storing the session token securely
- Checking token validity on app open and routing accordingly
- Not allowing navigation past S-04 without a season selection
- Not showing the forgot password link unless a recognised email is entered

---

## 11. Convex Architecture

### Tables

| Table | Purpose |
|---|---|
| `users` | One record per user. Central identity record. |
| `passwordCredentials` | One record per email/password user. Stores bcrypt hash. |
| `passwordResetTokens` | Short-lived tokens for password reset flow. |

### Mutations

| Mutation | What it does |
|---|---|
| `signUpWithEmail(email, password, displayName)` | Validates inputs. Checks email uniqueness. Creates user and passwordCredential records. Returns session token. |
| `signInWithEmail(email, password)` | Looks up user by email. Compares password hash. Returns session token. |
| `signInWithGoogle(idToken)` | Verifies ID token with Google. Creates or finds user. Returns session token. |
| `signInWithApple(identityToken, displayName?)` | Verifies identity token with Apple. Creates or finds user. Returns session token. |
| `requestPasswordReset(email)` | Creates a passwordResetToken and triggers the reset email. Always returns success to prevent enumeration. |
| `resetPassword(token, newPassword)` | Validates token. Hashes new password. Updates passwordCredential. Invalidates token. Returns session token. |
| `completeOnboarding(userId, spiritualSeason)` | Sets hasCompletedOnboarding: true and writes spiritualSeason on the user record. |

### Queries

| Query | What it returns |
|---|---|
| `getSessionUser(token)` | Verifies the JWT and returns the user record. Used on app open. Returns null if token is invalid or expired. |
| `getOnboardingStatus(userId)` | Returns `hasCompletedOnboarding` and `spiritualSeason`. Used to decide routing after auth. |

### Indexes Needed

- `users` by `email` — unique index, used on every sign in and sign up
- `passwordResetTokens` by `token` — for validation on reset
- `passwordResetTokens` by `userId` — to invalidate old tokens before creating a new one
- `paystackCustomerMaps` by `userId` — already noted in Donations, referenced here since userId is the key

---

## 12. Function Contracts

### Mutation: `signUpWithEmail`

**Inputs:**
- `email` — string
- `password` — string (minimum 8 characters, not hashed)
- `displayName` — string

**Returns:**
- `sessionToken` — signed JWT
- `userId`
- `hasCompletedOnboarding` — always `false` on new sign up

**Errors:**
- `EMAIL_ALREADY_REGISTERED`
- `INVALID_EMAIL_FORMAT`
- `PASSWORD_TOO_SHORT`

---

### Mutation: `signInWithEmail`

**Inputs:**
- `email` — string
- `password` — string (plain text, compared against hash)

**Returns:**
- `sessionToken`
- `userId`
- `hasCompletedOnboarding` — frontend uses this to route to S-03 or S-05

**Errors:**
- `INVALID_CREDENTIALS` — used for both wrong email and wrong password. Do not specify which one failed.
- `INVALID_EMAIL_FORMAT`

---

### Mutation: `signInWithGoogle`

**Inputs:**
- `idToken` — Google ID token from frontend OAuth flow

**Returns:**
- `sessionToken`
- `userId`
- `hasCompletedOnboarding`
- `isNewUser` — boolean. `true` if a new account was just created.

**Errors:**
- `INVALID_GOOGLE_TOKEN`
- `GOOGLE_VERIFICATION_FAILED`

---

### Mutation: `signInWithApple`

**Inputs:**
- `identityToken` — Apple JWT from frontend Sign In with Apple flow
- `displayName` — string or null (Apple only provides this on the very first sign in)

**Returns:**
- `sessionToken`
- `userId`
- `hasCompletedOnboarding`
- `isNewUser` — boolean

**Errors:**
- `INVALID_APPLE_TOKEN`
- `APPLE_VERIFICATION_FAILED`

---

### Mutation: `requestPasswordReset`

**Inputs:**
- `email` — string

**Returns:**
- `success: true` — always, regardless of whether the email exists or is an OAuth account

**Internal behavior:**
- If email exists and is an email/password account: create a `passwordResetToken`, send the reset email
- If email does not exist or is an OAuth account: do nothing, but still return `success: true`

---

### Mutation: `resetPassword`

**Inputs:**
- `token` — string
- `newPassword` — string (minimum 8 characters)

**Returns:**
- `sessionToken`
- `userId`

**Errors:**
- `TOKEN_INVALID`
- `TOKEN_EXPIRED`
- `TOKEN_ALREADY_USED`
- `PASSWORD_TOO_SHORT`

---

### Mutation: `completeOnboarding`

**Inputs:**
- `userId` — string
- `spiritualSeason` — one of the six valid season values

**Returns:**
- `success: true`
- `spiritualSeason` — echoed back for confirmation

**Errors:**
- `INVALID_SEASON_VALUE`
- `ONBOARDING_ALREADY_COMPLETE` — silently return success if called again; do not overwrite existing season value
- `USER_NOT_AUTHENTICATED`

---

### Query: `getSessionUser`

**Inputs:**
- `token` — JWT string

**Returns:**
- Full user record (userId, displayName, email, hasCompletedOnboarding, spiritualSeason, region) if token is valid
- `null` if token is invalid or expired

---

## 13. Analytics Events

### Event: `account_created`

Triggered when a new user record is written by any auth method.

**Payload:**
- `userId`
- `authProvider` — `email`, `google`, or `apple`
- `region`
- `createdAt`

---

### Event: `user_signed_in`

Triggered on every successful sign in — new or returning.

**Payload:**
- `userId`
- `authProvider`
- `isNewUser` — boolean
- `hasCompletedOnboarding`
- `signedInAt`

---

### Event: `onboarding_completed`

Triggered when `completeOnboarding` runs successfully.

**Payload:**
- `userId`
- `spiritualSeason`
- `completedAt`

---

### Analytics Questions This System Must Support

| Question | How to answer it |
|---|---|
| How many users have signed up? | Count `account_created` events |
| Which auth method do users prefer? | Group `account_created` by `authProvider` |
| What percentage of sign-ups complete onboarding? | Compare `account_created` count to `onboarding_completed` count |
| Which spiritual season do users most commonly select? | Group `onboarding_completed` events by `spiritualSeason` |
| What is the geographic split of the user base? | Group `account_created` by `region` |
| Does spiritual season predict formation outcome? | Join `onboarding_completed.spiritualSeason` with `pathDebrief.q1Response` via userId |

The last question requires data from the Session Feedback system but the `spiritualSeason` stored on the user record — and copied to every feedback record — makes the join straightforward.

---

## 14. Edge Cases and Failure Handling

### Edge Cases

- **User signs up with email, later signs in with Google using the same email:** The backend detects the matching email. Return the existing user session rather than creating a duplicate. The `authProvider` field is not overwritten — it stays as `email`. Add a note to the user record that a Google login was attempted with this email if needed for future account linking.
- **Apple Sign In on second visit (no email provided by Apple):** The backend uses the Apple user ID (not email) to identify the returning user. The Apple user ID must be stored on the user record or a separate mapping table at first sign-in.
- **User exits the app between S-03 and S-04 before completing onboarding:** `hasCompletedOnboarding` is still `false`. On next app open, the user is routed back to S-03. Their account exists but onboarding is simply restarted.
- **User submits `completeOnboarding` twice (e.g. double-tap on Start My Journey):** The second call hits the `ONBOARDING_ALREADY_COMPLETE` check and returns success silently. The spiritual season is not overwritten.
- **Password reset token is clicked after it has expired:** Return `TOKEN_EXPIRED`. The user can request a fresh reset link.
- **Two devices try to sign in simultaneously with the same account:** Both get valid session tokens. The 30-day JWT is stateless — both sessions are valid concurrently. This is acceptable for the prototype.

### Failure Handling

- If Google or Apple token verification fails due to a network error (rather than an invalid token), return `GOOGLE_VERIFICATION_FAILED` or `APPLE_VERIFICATION_FAILED` with a message the frontend can display as a retry prompt.
- If `completeOnboarding` fails after S-04, the frontend should retry before routing to Home. Losing the spiritual season value means the user will never receive a recommended path, which affects both their experience and the analytics data.
- If `getSessionUser` cannot be reached on app open, show a loading state briefly rather than routing to the sign-in screen immediately. One retry is appropriate before falling back to unauthenticated.

---

## 15. Security Rules

- Passwords must never be stored in plain text. Always hash with bcrypt before writing to the database.
- Passwords must never be logged, included in error messages, or returned in any response.
- The JWT signing secret must be stored as an environment variable. Never hardcode it.
- Google ID tokens must be verified server-side with Google's public keys. Never trust an ID token without verification.
- Apple identity tokens must be verified server-side with Apple's public keys. Never trust without verification.
- Password reset tokens must be random, unpredictable strings. Use a cryptographically secure random generator.
- `requestPasswordReset` must always return the same response regardless of whether the email exists — this prevents attackers from using the endpoint to discover registered email addresses.
- `INVALID_CREDENTIALS` on sign in must not reveal whether the email or the password was wrong — return the same error for both.
- Session JWTs must be signed with a strong secret. A compromised JWT secret would allow anyone to forge valid sessions.
- `passwordResetTokens` records with `usedAt` set should be considered fully consumed and must not be accepted again.

---

## 16. Performance Notes

- `getSessionUser` is called on every app open. It must return in under 150ms. The JWT can be verified in-memory without a database lookup if the user profile data is embedded in the token — consider whether to embed it or always fetch fresh from the database.
- For the prototype, embedding `userId`, `displayName`, `hasCompletedOnboarding`, and `spiritualSeason` in the JWT payload is acceptable. This allows instant routing on app open without a database read.
- If user profile data is embedded in the JWT, note that changes to `hasCompletedOnboarding` or `spiritualSeason` will not be reflected until the token is refreshed. This is acceptable given the 30-day token lifetime and the fact that onboarding only happens once.
- `signUpWithEmail` involves a bcrypt hash computation, which is deliberately slow. This is expected behavior — bcrypt is tuned to be computationally expensive to resist brute-force attacks. Do not optimize this away.
- Index `users` by email. Sign in and sign up both do an email lookup. Without an index, these queries will scan the entire users table.

---

## 17. AI Agent Guidance

Prioritize:
- Email uniqueness check as the first step in `signUpWithEmail` — before hashing the password or writing anything
- Server-side verification of Google and Apple tokens — never skip this even in development
- The same error message for wrong email and wrong password on sign in — `INVALID_CREDENTIALS` for both
- `completeOnboarding` being idempotent — the second call returns success without overwriting the spiritual season
- JWT secret stored as an environment variable with no fallback default

Avoid:
- Logging password values at any point
- Storing any OAuth token (Google ID token, Apple identity token) in the database — they are short-lived and should be used once for verification then discarded
- Creating a second user record when an existing email is found during OAuth sign in
- Assuming Apple will provide the user's email on every sign in — it only does this once

---

## 18. Acceptance Criteria

- [ ] A new user can sign up with email and password and is routed to S-03 onboarding
- [ ] A returning user can sign in with email and password and is routed to S-05 Home
- [ ] A new user can sign up with Google OAuth and is routed to S-03 onboarding
- [ ] A new user can sign up with Apple Sign In and is routed to S-03 onboarding
- [ ] A returning user can sign in with Google or Apple and is routed to S-05 Home
- [ ] Email uniqueness is enforced — a second sign up with the same email returns `EMAIL_ALREADY_REGISTERED`
- [ ] Passwords shorter than 8 characters are rejected
- [ ] Passwords are stored as bcrypt hashes and never in plain text
- [ ] `requestPasswordReset` returns success regardless of whether the email exists
- [ ] A password reset token expires after 1 hour
- [ ] A used password reset token cannot be used again
- [ ] `completeOnboarding` sets `hasCompletedOnboarding: true` and stores the selected spiritual season
- [ ] Calling `completeOnboarding` twice does not overwrite the spiritual season
- [ ] Returning users skip S-03 and S-04 entirely on every subsequent visit
- [ ] The session token persists for 30 days
- [ ] `getSessionUser` returns null for an expired or invalid token
- [ ] The six valid spiritual season values are enforced — invalid values are rejected
- [ ] All three analytics events fire correctly on account creation, sign in, and onboarding completion

---

## 19. Future Expansion (Not MVP)

- Password change after sign in (authenticated password update)
- Account deletion with data erasure
- Email address changes
- "Update your spiritual season" feature — letting users revisit S-04 to update their profile
- Phone number authentication
- Two-factor authentication
- Session management — letting users view and revoke active sessions
- Admin user roles with elevated access
- Token refresh to extend sessions without re-authentication
