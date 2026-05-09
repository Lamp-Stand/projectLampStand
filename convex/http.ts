import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

// Register all Convex Auth HTTP routes (token refresh, sign-out, OAuth callbacks, etc.)
auth.addHttpRoutes(http);

export default http;
