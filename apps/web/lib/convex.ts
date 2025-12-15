import { ConvexReactClient } from "convex/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "http://localhost:3210";

// Create a single Convex client for the entire app
// In development, this will connect to the local Convex dev server
// In production, this will connect to your deployed Convex backend
export const convex = new ConvexReactClient(convexUrl);