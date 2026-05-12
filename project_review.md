# LampStand — Project Review

## What Is This?

**LampStand** is a mobile-first faith/spiritual formation web app built with **Next.js 16** (App Router) and **Convex** as its backend-as-a-service. It guides users through structured 7-day devotional "paths" — each containing daily reading sessions, reflections, and insights.

The UI is modeled after a Figma design (a `User Dashboard.png` reference image exists in the repo root) and is clearly targeting a **mobile/PWA feel** with a fixed bottom navigation bar, safe-area padding, and snap-scrollable carousels.

---

## How to Set Up & Run

### Prerequisites
- **Node.js** ≥ 18 (Next.js 16 requires it)
- **pnpm** 10.x (the `packageManager` field pins `pnpm@10.30.2`)
- A **Convex** account (free tier works) — [convex.dev](https://convex.dev)
- A **Resend** account (for sending OTP emails) — [resend.com](https://resend.com)

### Step-by-step

```bash
# 1. Clone the repo and enter the directory
cd "c:\Users\Kamiye\Dex Files\projectLampStand"

# 2. Install dependencies
pnpm install

# 3. Initialize Convex (login & link to a project)
npx convex dev --once
#    ↳ This will prompt you to log in and create/select a Convex project.
#      It generates a `.env.local` file with:
#        CONVEX_DEPLOYMENT=dev:your-deployment
#        NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud

# 4. Add your Resend API key as a Convex environment variable
#    In the Convex dashboard (https://dashboard.convex.dev), go to your
#    project → Settings → Environment Variables, and add:
#      AUTH_RESEND_KEY = re_xxxxxxx  (your Resend API key)

# 5. Start the Convex dev server (keeps schema/functions synced)
npx convex dev
#    ↳ Leave this running in one terminal

# 6. In a second terminal, start the Next.js dev server
pnpm dev
#    ↳ Opens at http://localhost:3000
```

### Environment Variables Summary

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | `.env.local` (auto-created by `npx convex dev`) | Client-side Convex connection URL |
| `CONVEX_DEPLOYMENT` | `.env.local` (auto-created) | Identifies your Convex deployment |
| `AUTH_RESEND_KEY` | Convex Dashboard → Environment Variables | Resend API key for sending OTP emails |

> [!IMPORTANT]
> You need **two terminals** running simultaneously: one for `npx convex dev` (syncs your backend functions) and one for `pnpm dev` (runs Next.js).

---

## Backend Architecture (Convex)

The backend is entirely **Convex** — a serverless BaaS (Backend-as-a-Service) that provides a real-time database, serverless functions, and authentication out of the box. There is **no traditional server, no API routes, no database to manage**.

### Architecture Diagram

```mermaid
graph TD
    subgraph "Browser (Next.js Client)"
        A["ConvexAuthNextjsProvider"] --> B["ConvexReactClient"]
        B -->|"useQuery / useMutation"| C["Convex Cloud"]
    end

    subgraph "Next.js Server (Middleware)"
        D["convexAuthNextjsMiddleware"] -->|"checks auth cookies"| E["Route protection"]
    end

    subgraph "Convex Cloud Backend"
        C --> F["convex/users.ts<br/>(queries + mutations)"]
        C --> G["convex/auth.ts<br/>(Convex Auth)"]
        G --> H["convex/otp/ResendOTP.ts<br/>(Email OTP via Resend)"]
        G --> I["convex/http.ts<br/>(Auth HTTP routes)"]
        F --> J["Convex Database<br/>(schema.ts)"]
        G --> J
    end

    style C fill:#335E78,color:white
    style J fill:#1E1E1E,color:white
```

### Backend Files Breakdown

| File | Purpose |
|---|---|
| [schema.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/schema.ts) | Defines the database schema. Extends Convex Auth's built-in tables (`authSessions`, `authAccounts`, `authVerificationCodes`) with a custom `users` table that adds `firstName`, `lastName`, `phoneNumber` fields. Has an index on `email`. |
| [auth.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/auth.ts) | Configures Convex Auth with a single provider: `ResendOTP`. Exports `auth`, `signIn`, `signOut`, `store`, `isAuthenticated` helpers. |
| [auth.config.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/auth.config.ts) | Auth provider config — points at the Convex site URL as the auth domain. |
| [otp/ResendOTP.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/otp/ResendOTP.ts) | Custom email OTP provider using [Resend](https://resend.com). Generates a **4-digit numeric code** (via `@oslojs/crypto`), valid for 15 minutes. Sends via Resend's API from `onboarding@resend.dev`. |
| [http.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/http.ts) | Registers Convex Auth's HTTP routes (token refresh, sign-out, OAuth callbacks) on the Convex HTTP router. |
| [users.ts](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/convex/users.ts) | Two functions: `me` (query — returns current user's profile) and `updateProfile` (mutation — saves firstName/lastName/phoneNumber). |

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Next.js Frontend
    participant MW as Middleware
    participant CX as Convex Cloud
    participant RS as Resend API

    U->>FE: Enters email, clicks "Continue"
    FE->>CX: signIn("resend-otp", {email})
    CX->>RS: Send 4-digit OTP email
    RS-->>U: Email with code
    U->>FE: Enters 4-digit code
    FE->>CX: signIn("resend-otp", {email, code})
    CX-->>FE: Session cookie set
    FE->>FE: Move to Step 3 (profile form)
    U->>FE: Fills firstName, lastName, phone
    FE->>CX: updateProfile({firstName, lastName, phoneNumber})
    FE->>MW: Navigate to /dashboard
    MW->>CX: isAuthenticated() ✓
    MW-->>FE: Allow access
```

### What's Actually Wired Up vs. Hardcoded

> [!WARNING]
> The backend is currently **minimal** — only authentication and user profile are actually connected to Convex. All other page content is **hardcoded mock data**.

| Feature | Status | Details |
|---|---|---|
| **Email OTP auth** | ✅ Live | Fully wired: email → OTP → session cookie |
| **User profile** | ✅ Live | `users.me` query + `users.updateProfile` mutation |
| **Route protection** | ✅ Live | Middleware guards `/dashboard`, `/paths`, `/my-journey`, `/profile` |
| **Dashboard content** | ❌ Hardcoded | Active path, spotlight, recommended — all static JSX |
| **Paths listing** | ❌ Hardcoded | Static array of 6 journeys in the component |
| **Path detail** | ❌ Hardcoded | "Trust in Uncertainty" is a static route with inline data |
| **My Journey list** | ❌ Hardcoded | `mockPaths` array, no backend query |
| **Journey detail** | ❌ Hardcoded | `mockPath` object, no API fetch |
| **Session reading** | ❌ Hardcoded | Session/feedback pages exist but use static data |
| **Google OAuth** | ❌ UI Only | Button exists on login but is not wired to any provider |
| **Search** | ❌ UI Only | Search input on Paths page does nothing |
| **Notifications** | ❌ UI Only | Bell icon in header — no backend |
| **Profile page** | ❌ Missing | Route `/profile` is protected but no page exists |

### Backend Plan Documents

The `backend-plan/` directory contains 5 detailed planning docs for future features:

| Document | Topic |
|---|---|
| `lampstand_auth_onboarding.md` | Auth & onboarding flow specification |
| `lampstand_donations_v3.md` | Donations/giving system design |
| `lampstand_fpe.md` | "Formation Path Engine" — the core content system |
| `lampstand_path_discovery_signals.md` | Recommendation/discovery signals |
| `lampstand_session_feedback.md` | Session completion feedback system |

These are design specs, **not implemented yet**.

---

## Code Quality Observations

### Good
- Clean 3-step onboarding flow (email → OTP → profile) is well-structured
- Proper middleware-based route protection
- Design system tokens in `globals.css` are thorough (colors, spacing, radii from Figma)
- Tailwind v4 with `@theme` for custom tokens
- Inter font loaded via `next/font` for performance

### Issues to Note

1. **`Input` component doesn't accept `disabled` prop** — The dashboard's profile step passes `disabled` to `<Input>` but the component's `InputProps` interface doesn't include it. This would cause a TypeScript error.

2. **Duplicate page structures** — `app/paths/trust-in-uncertainty/page.tsx` and `app/my-journey/[id]/page.tsx` render very similar "path detail" views with duplicated session data. This should be a single reusable component fed by backend data.

3. **`dangerouslySetInnerHTML` for CSS** — Several pages inject CSS via `<style dangerouslySetInnerHTML>`. This is unnecessary — these styles belong in `globals.css` or a CSS module.

4. **External avatar URL** — Dashboard uses `https://i.pravatar.cc/150` — this will fail without internet and should use the user's actual profile or a local fallback.

5. **Missing `/profile` page** — The route is protected in middleware and linked in `BottomNav`, but no `app/profile/page.tsx` exists. This will 404.

6. **`<img>` vs `<Image>`** — Mixed usage of native `<img>` tags and Next.js `<Image>`. The `BottomNav` and dashboard use `<img>` directly, missing Next.js image optimization.

7. **CSS class typo** — In [paths/page.tsx line 80](file:///c:/Users/Kamiye/Dex%20Files/projectLampStand/app/paths/page.tsx#L80): `bg-[rgba(232, 232, 232, 1)` is missing the closing bracket — this will produce a broken Tailwind class.
