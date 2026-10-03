# Lampstand Backend Implementation Guide

## 1. Introduction & Core Philosophy
Lampstand is a mobile-first faith formation app. Its backend is designed to be **calm, deterministic, and highly analytical**. 
Unlike a standard social app, Lampstand's backend does not use feeds, followers, or likes. Instead, it tracks linear progression through curated "paths", captures lightweight feedback, and carefully measures the impact of the formation journey.

The backend acts as the single source of truth. The frontend is not trusted to enforce logic—whether a session is unlocked, whether a donation has been processed, or whether a user has completed onboarding, these rules are strictly enforced by backend mutations.

## 2. Infrastructure Stack

Lampstand uses a modern serverless stack built entirely around **Convex**. There is no separate API server or Postgres database.

*   **Next.js 16 (App Router):** The frontend framework. Contains middleware for route protection.
*   **Convex Cloud:** Acts as the primary backend, providing:
    *   **Real-time Database:** NoSQL, relational-like document store.
    *   **Serverless Functions:** Queries (read-only, reactive) and Mutations (transactional writes).
    *   **Convex Auth:** Identity management.
*   **Resend:** Used exclusively for sending 4-digit OTP emails for passwordless login.
*   **Lemon Squeezy:** The Merchant of Record (MoR) payment gateway for handling USD and NGN one-time and recurring monthly donations under a dual-store architecture.

### Architecture Diagram

```mermaid
graph TD
    subgraph Frontend ["Next.js Client (App Router)"]
        UI[UI Components]
        ConvexClient[Convex React Client]
        UI -->|useQuery / useMutation| ConvexClient
    end

    subgraph Backend ["Convex Cloud"]
        ConvexClient -->|RPC Calls| Functions[Convex Functions & Auth]
        Functions --> Database[(Convex Database)]
        
        subgraph Systems ["Core Backend Systems"]
            AO[1. Auth & Onboarding]
            FPE[2. Formation Progression]
            SF[3. Session Feedback]
            PDS[4. Path Discovery]
            DON[5. Donations]
        end
        
        Functions -.-> Systems
    end

    subgraph External ["3rd Party Integrations"]
        Functions -->|OTP Trigger| Resend[Resend API]
        Functions -->|Payment Init & Webhooks| LemonSqueezy[Lemon Squeezy API]
        Google[Google OAuth] --> Functions
        Apple[Apple Sign In] --> Functions
    end
```

## 3. The 5 Core Systems

The backend logic is strictly partitioned into 5 domains.

### System 1: Auth & Onboarding (AO)
*   **Role:** Frictionless identity and initial context gathering.
*   **Core Flow:** Users log in via Email OTP (via Resend), Google, or Apple. Upon first login, they complete an onboarding step to select their "Spiritual Season" (e.g., "Feeling uncertain about the future").
*   **Why it matters:** The chosen `spiritualSeason` is permanently attached to their profile and forms the baseline for all subsequent analytics.
*   **Key Entities:** `users`, `passwordCredentials`, `passwordResetTokens`
*   **Deep Dive:** [Read the AO Spec](./lampstand_auth_onboarding.md)

### System 2: Formation Progression Engine (FPE)
*   **Role:** Enforcing step-by-step progress through 7-day paths.
*   **Core Flow:** A user starts a path. They complete Day 1. The backend unlocks Day 2. The user cannot skip to Day 3. Once Day 7 is finished, the path is marked `complete`.
*   **Why it matters:** It ensures the product delivers a grounded, guided experience rather than a free-for-all content library.
*   **Key Entities:** `paths`, `sessions`, `userPaths` (tracks current day), `userSessionCompletions` (immutable log of completed days).
*   **Deep Dive:** [Read the FPE Spec](./lampstand_fpe.md)

### System 3: Session Feedback (SF)
*   **Role:** Measuring the effectiveness of the content without feeling like a survey.
*   **Core Flow:** After every session, users provide a quick "Session Pulse" (e.g., "Landed deeply"). After Day 7, they provide a deeper "Path Debrief" (e.g., "Do you feel more grounded?").
*   **Why it matters:** This provides the core product metric: *Is Lampstand actually forming people?*
*   **Key Entities:** `sessionPulses`, `pathDebriefs`
*   **Deep Dive:** [Read the SF Spec](./lampstand_session_feedback.md)

### System 4: Path Discovery Signals (PDS)
*   **Role:** Passive demand research for unreleased content.
*   **Core Flow:** The Discovery screen shows 30 "Coming Soon" paths. When a user taps one, the backend records an "interest tap" and optional email opt-in.
*   **Why it matters:** It tells the content team exactly which paths to write next based on real user struggles.
*   **Key Entities:** `pathInterestTaps`, `pathInterestCounts` (pre-computed counter).
*   **Deep Dive:** [Read the PDS Spec](./lampstand_path_discovery_signals.md)

### System 5: Donations (DON)
*   **Role:** Inviting voluntary support post-formation.
*   **Core Flow:** After the Day 7 debrief, users are invited to give. The backend initializes Lemon Squeezy checkouts (One-Time or Monthly) and listens for Lemon Squeezy webhooks to finalize the donation state.
*   **Why it matters:** It answers the question: *Are users willing to financially support the mission after a meaningful journey?*
*   **Key Entities:** `donations`, `donationSkips`, `lemonSqueezyCustomerMaps`, `lemonSqueezyVariantMaps`.
*   **Deep Dive:** [Read the DON Spec](./lampstand_donations_v4_lemonsqueezy.md)

## 4. Entity Relationship Mapping

The database schema is heavily user-centric. Almost every record belongs to a user and tells the story of their journey.

```mermaid
erDiagram
    %% Core Identity
    USER {
        string userId PK
        string email
        string authProvider
        string spiritualSeason
    }

    %% Content Catalog
    PATH {
        string pathId PK
        string title
        boolean isLive
    }
    SESSION {
        string sessionId PK
        string pathId FK
        number dayNumber
    }

    %% FPE (Progression)
    USER-PATH {
        string userPathId PK
        string userId FK
        string pathId FK
        number currentDay
        string status
    }
    USER-SESSION-COMPLETION {
        string completionId PK
        string userId FK
        string sessionId FK
    }

    %% Feedback & Signals
    SESSION-PULSE {
        string pulseId PK
        string userId FK
        string sessionId FK
        string q1Response
    }
    PATH-DEBRIEF {
        string debriefId PK
        string userId FK
        string pathId FK
        string q1Response
    }
    PATH-INTEREST-TAP {
        string tapId PK
        string userId FK
        string pathId FK
    }

    %% Donations
    DONATION {
        string donationId PK
        string userId FK
        string pathId FK
        string triggerContext
        string currency
        number amountMinor
        string donationType
        string status
        string lemonSqueezyCheckoutId
        string lemonSqueezyOrderId
        string lemonSqueezySubscriptionId
    }
    DONATION-SKIP {
        string skipId PK
        string userId FK
        string pathId FK
        string triggerContext
        string spiritualSeason
    }

    USER ||--o{ USER-PATH : "starts"
    USER ||--o{ USER-SESSION-COMPLETION : "completes"
    USER ||--o{ SESSION-PULSE : "submits"
    USER ||--o{ PATH-DEBRIEF : "submits"
    USER ||--o{ PATH-INTEREST-TAP : "taps"
    USER ||--o{ DONATION : "initiates"
    USER ||--o{ DONATION-SKIP : "skips"
    
    PATH ||--o{ SESSION : "contains"
    PATH ||--o{ USER-PATH : "tracked-by"
```

## 5. The "Snapshot" Analytics Pattern

Lampstand relies heavily on **denormalized snapshots** for analytics. 

When a user performs an important action (submitting feedback, tapping a coming soon path, initiating a donation), the backend **copies** the user's `spiritualSeason` from their profile directly onto the new event record. Similarly, the `pathDebriefQ1Response` is copied onto `donation` records.

**Why?**
This ensures that analytics queries (e.g., *"Did users in the 'pressure_stress' season donate more?"*) can be performed instantly by querying a single table, without needing complex, slow joins across the Convex database.

## 6. Golden Rules for Implementation

If you are an AI coding agent or a human developer working on this backend, abide by these rules:

1. **Backend enforces everything:** Never trust the frontend. If a user tries to complete Day 3 when they are on Day 2, the mutation must reject it with `SESSION_LOCKED`.
2. **Idempotency is required:** Users might double-tap buttons or webhooks might fire twice. Mutations like `completeSession`, `recordTap`, and `handleLemonSqueezyWebhook` must check for existing completed states and return silently/successfully without duplicating data.
3. **Immutability for Events:** `userSessionCompletions`, `sessionPulses`, and `pathDebriefs` are written once and never updated. They are event logs.
4. **No Floats for Currency:** All donation amounts must be handled as integers (`amountMinor`) representing cents (USD) or kobo (NGN).
5. **No plain-text passwords:** Always use `bcrypt` for email/password sign-ups. Google/Apple OAuth users will not have passwords stored.
 