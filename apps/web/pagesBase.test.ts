import { describe, expect, it } from "vitest";
import { resolvePagesBase } from "./pagesBase.ts";

describe("resolvePagesBase", () => {
  it("keeps local dev at the site root", () => {
    expect(resolvePagesBase({})).toBe("/");
    expect(resolvePagesBase({ GITHUB_REPOSITORY: "chalo0518-ctrl/exiles-ledger" })).toBe("/");
  });

  it("uses the current repository name when GitHub Pages builds production", () => {
    expect(
      resolvePagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "chalo0518-ctrl/poe2-regex",
      }),
    ).toBe("/poe2-regex/");
  });

  it("follows a renamed repository", () => {
    expect(
      resolvePagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "chalo0518-ctrl/exiles-ledger",
      }),
    ).toBe("/exiles-ledger/");
  });

  it("reads the repository name from an origin URL", () => {
    expect(
      resolvePagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "https://github.com/chalo0518-ctrl/exiles-ledger.git",
      }),
    ).toBe("/exiles-ledger/");
    expect(
      resolvePagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "git@github.com:chalo0518-ctrl/poe2-regex.git",
      }),
    ).toBe("/poe2-regex/");
  });

  it("accepts the standing preview base", () => {
    expect(
      resolvePagesBase({
        PAGES_BASE: "/exiles-ledger/preview",
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "chalo0518-ctrl/exiles-ledger",
      }),
    ).toBe("/exiles-ledger/preview/");
  });

  it("lets a pull request preview override the production base", () => {
    expect(
      resolvePagesBase({
        PAGES_BASE: "/poe2-regex/pr-preview/pr-13",
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "chalo0518-ctrl/exiles-ledger",
      }),
    ).toBe("/poe2-regex/pr-preview/pr-13/");
  });

  it("rejects a protocol-relative base", () => {
    expect(() => resolvePagesBase({ PAGES_BASE: "//evil.example/poe2-regex/" })).toThrow(/absolute path/);
  });

  it("rejects a GitHub Pages build with no repository name", () => {
    expect(() => resolvePagesBase({ GITHUB_PAGES: "true" })).toThrow(/repository name/);
    expect(() =>
      resolvePagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "chalo0518-ctrl/../../etc",
      }),
    ).toThrow(/repository name/);
  });
});
