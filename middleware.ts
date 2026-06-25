import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isSignInPage = createRouteMatcher(["/"]);

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/paths(.*)",
  "/my-journey(.*)",
  "/profile(.*)",
]);

export default convexAuthNextjsMiddleware(
  async (request, { convexAuth }) => {
    // ── Development: skip the hard redirect guard ──────────────────────────
    // Every time `npx convex dev` restarts it rotates its JWT signing key.
    // isAuthenticated() then returns false for still-valid sessions, causing
    // mid-navigation redirects back to the sign-in page. In dev we rely on
    // client-side Convex queries (which use the refresh token) to handle auth
    // state instead. The sign-in page redirect for authenticated users is
    // intentionally skipped too — a minor inconvenience vs. constant kick-outs.
    if (process.env.NODE_ENV === "development") {
      return;
    }

    // ── Production: normal auth guards ────────────────────────────────────
    let authenticated = false;
    try {
      authenticated = await convexAuth.isAuthenticated();
    } catch (err) {
      // Transient network fetch failures (e.g. brief drop to Convex Cloud)
      // should not redirect an authenticated user back to the sign-in page.
      // Log the issue and fail open — the client-side auth guard will handle
      // any genuinely unauthenticated requests.
      console.warn("Returning false from isAuthenticated because", err);

      // If we can't verify auth, allow the request through for protected routes
      // (the page-level Convex query will redirect if truly unauthenticated).
      // Only hard-redirect away from the sign-in page if we know they're authed.
      return;
    }

    // Redirect authenticated users away from the sign-in page to dashboard.
    // /onboarding will then redirect to /dashboard if already complete.
    if (isSignInPage(request) && authenticated) {
      return nextjsMiddlewareRedirect(request, "/dashboard");
    }

    // Redirect unauthenticated users to sign-in
    if (isProtectedRoute(request) && !authenticated) {
      return nextjsMiddlewareRedirect(request, "/");
    }
  },
  {
    // Keep sessions alive for 30 days
    cookieConfig: { maxAge: 60 * 60 * 24 * 30 },
    verbose: true,
  },
);

export const config = {
  // Run on all routes except static files and Next.js internals
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
