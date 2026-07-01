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
    // TEMPORARY: skip redirects in both dev and prod to allow direct navigation/testing of pages.
    return;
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
