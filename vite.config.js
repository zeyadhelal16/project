import { defineConfig } from "vite";

// Base path configuration:
// - For GitHub Pages repository deployment (https://<user>.github.io/<repo>/):
//   set base to "/<repo>/" (example: "/task-management/").
// - For a root-domain deployment (Cloudflare Pages, custom domain, or user.github.io site):
//   keep base as "/".
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.js"],
    restoreMocks: true,
    clearMocks: true
  }
});
