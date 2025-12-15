import { defineConfig } from "convex/config";

export default defineConfig({
  // Add your Convex deployment configuration here
  // For development, we'll use local self-hosted setup
  codegen: {
    // Generate types for better DX
    generateTypescriptTypes: true,
  },
  // Self-hosted configuration for privacy-first deployment
  selfHosting: {
    // Convex server will run on port 3210 by default
    port: 3210,
  },
});