import { ConvexError } from "convex/values";

// Studio's server functions throw ConvexError with a plain-language message.
// Anything else (network, unexpected failure) gets a generic fallback.
export function errorText(error: unknown): string {
  if (error instanceof ConvexError && typeof error.data === "string") {
    return error.data;
  }
  return "Something went wrong. Please try again.";
}
