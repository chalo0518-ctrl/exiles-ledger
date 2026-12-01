import { execFileSync } from "node:child_process";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { resolvePagesBase } from "./pagesBase.ts";
import { applyStandingPreviewTitle } from "./src/siteBrand.ts";

function repositorySource(): string | undefined {
  const fromActions = process.env.GITHUB_REPOSITORY?.trim();
  if (fromActions) return fromActions;
  if (process.env.GITHUB_PAGES !== "true") return undefined;
  try {
    return execFileSync("git", ["remote", "get-url", "origin"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return undefined;
  }
}

const pagesBase = resolvePagesBase({
  PAGES_BASE: process.env.PAGES_BASE,
  GITHUB_PAGES: process.env.GITHUB_PAGES,
  GITHUB_REPOSITORY: repositorySource(),
});

function standingPreviewTitle(base: string): Plugin {
  return {
    name: "standing-preview-title",
    transformIndexHtml(html) {
      return applyStandingPreviewTitle(html, base);
    },
  };
}

export default defineConfig({
  base: pagesBase,
  plugins: [react(), tailwindcss(), standingPreviewTitle(pagesBase)],
  resolve: {
    alias: {
      "@poe2-regex/regex": path.resolve(import.meta.dirname, "../../packages/regex/src/index.ts"),
      "@poe2-regex/data": path.resolve(import.meta.dirname, "../../packages/data/src/index.ts"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 43127,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 43127,
    strictPort: true,
  },
});
