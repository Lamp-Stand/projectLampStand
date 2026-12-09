import {
  convexAuthNextjsMiddleware,
  createRouteMatcher,
  nextjsMiddlewareRedirect,
} from "@convex-dev/auth/nextjs/server";

const isAuthPage = createRouteMatcher(["/auth"]);

const isProtectedRoute = createRouteMatcher([
  "/onboarding(.*)",
  "/paths(.*)",
  "/my-journey(.*)",
  "/profile(.*)",
  "/admin(.*)",
  "/studio(.*)",
]);

export default convexAuthNextjsMiddleware(
  async (request, { convexAuth }) => {
    // Authenticated users at /auth → go home
    if (isAuthPage(request) && (await convexAuth.isAuthenticated())) {
      return nextjsMiddlewareRedirect(request, "/");
    }
    // Unauthenticated users at protected routes → go to /auth
    if (isProtectedRoute(request) && !(await convexAuth.isAuthenticated())) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }

    return;
  },
  {
    convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL,
    // Keep sessions alive for 365 days
    cookieConfig: { maxAge: 60 * 60 * 24 * 365 },
    verbose: true,
  },
);

export const config = {
  // Run on all routes except static files and Next.js internals
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
