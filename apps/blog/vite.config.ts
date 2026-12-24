import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

function getPostRoutes(): string[] {
  const dataPath = resolve(__dirname, "public/posts-data.json");
  const posts = JSON.parse(readFileSync(dataPath, "utf-8")) as Array<{
    slug: string;
  }>;
  const routes = posts.map((p) => p.slug.replace(/\.html$/, ""));
  // English mirrors are optional. They appear once a translation file exists.
  let english: string[] = [];
  try {
    english = JSON.parse(
      readFileSync(resolve(__dirname, "public/posts-en.json"), "utf-8")
    ) as string[];
  } catch {
    english = [];
  }
  return [
    ...routes,
    ...english.map((slug) => `/en${slug.replace(/\.html$/, "")}`),
  ];
}

export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: [
      "duet-ubuntu.dingo-mora.ts.net",
      ".dingo-mora.ts.net",
      ".ts.net",
      "localhost",
      "127.0.0.1",
      "ubuntu",
      "duet-ubuntu",
    ],
  },
  // Native tsconfig `paths` resolution (replaces the vite-tsconfig-paths plugin).
  resolve: { tsconfigPaths: true, dedupe: ["react", "react-dom"] },
  plugins: [
    tanstackStart({
      router: {
        routesDirectory: "./routes",
        generatedRouteTree: "./routeTree.gen.ts",
      },
      prerender: {
        enabled: true,
        // Explicit post routes always prerender; crawlLinks also discovers
        // tags/series/notes. Broken crawl targets (e.g. alias tags) must not
        // abort the whole site build — posts-content generation is the hard
        // gate for empty article bodies.
        routes: getPostRoutes(),
        crawlLinks: true,
        failOnError: false,
      },
    }),
    // Required by TanStack Start dev mode for the React Refresh runtime.
    viteReact(),
    tailwindcss(),
    {
      name: "wasm-resolve",
      enforce: "pre",
      resolveId(source: string) {
        if (source.startsWith("@duyet/wasm/pkg/")) {
          const relPath = source.replace("@duyet/wasm/", "");
          return resolve(__dirname, "../../packages/wasm", relPath);
        }
      },
    },
  ],
});
