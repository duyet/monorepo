import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: the TanStack Start plugin there calls a Vitest
// hook the installed Vitest 4 does not provide, and these tests don't need it.
export default defineConfig({
  plugins: [tsconfigPaths()],
});
