import { createHash } from "node:crypto";
import { cp, lstat, readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const URL_ATTR = /\b(?:src|href)="([^"]*)"/g;

function readBaseHref(html, label) {
  const matches = [...html.matchAll(/<base href="([^"]*)"/g)];
  if (matches.length !== 1 || !matches[0][1]) {
    throw new Error(`${label} needs a single base href`);
  }
  return matches[0][1];
}

export function expectedStandingBase(productionBase) {
  if (!productionBase.startsWith("/") || productionBase.startsWith("//") || !productionBase.endsWith("/")) {
    throw new Error(`standing preview base cannot be derived from ${productionBase}`);
  }
  return `${productionBase}preview/`;
}

function assertStandingHtml(html, standingBase) {
  const base = readBaseHref(html, "standing preview");
  if (base !== standingBase) {
    throw new Error(`refusing standing preview base ${base}; expected ${standingBase}`);
  }
  for (const match of html.matchAll(URL_ATTR)) {
    const url = match[1];
    if (!url.startsWith("/")) continue;
    if (url.startsWith("//") || !url.startsWith(standingBase)) {
      throw new Error(`standing preview asset loads from the official path: ${url}`);
    }
  }
}

async function assertNoSymlinks(rootDir) {
  async function walk(current) {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isSymbolicLink()) {
        throw new Error(`refusing symlink in standing preview: ${path.relative(rootDir, full)}`);
      }
      if (entry.isDirectory()) await walk(full);
    }
  }
  await walk(rootDir);
}

async function fingerprintOutsidePreview(siteDir) {
  const files = new Map();
  async function walk(current) {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === ".git") continue;
      const full = path.join(current, entry.name);
      const rel = path.relative(siteDir, full);
      if (rel === "preview" || rel.startsWith(`preview${path.sep}`)) continue;
      if (entry.isSymbolicLink()) throw new Error(`refusing symlink in site tree: ${rel}`);
      if (entry.isDirectory()) {
        await walk(full);
        continue;
      }
      if (!entry.isFile()) throw new Error(`refusing special file in site tree: ${rel}`);
      const body = await readFile(full);
      files.set(rel.split(path.sep).join("/"), createHash("sha256").update(body).digest("hex"));
    }
  }
  await walk(siteDir);
  return files;
}

function sameFingerprint(before, after) {
  if (before.size !== after.size) return false;
  for (const [file, hash] of before) {
    if (after.get(file) !== hash) return false;
  }
  return true;
}

export async function placeStandingPreview(siteDir, previewDir) {
  const siteRoot = path.resolve(siteDir);
  const previewRoot = path.resolve(previewDir);
  const destination = path.join(siteRoot, "preview");
  if (
    previewRoot === siteRoot ||
    previewRoot.startsWith(`${destination}${path.sep}`) ||
    destination.startsWith(`${previewRoot}${path.sep}`)
  ) {
    throw new Error("standing preview build must be outside the site directory");
  }

  const officialHtml = await readFile(path.join(siteRoot, "index.html"), "utf8");
  const productionBase = readBaseHref(officialHtml, "official site");
  const standingBase = expectedStandingBase(productionBase);
  const previewHtml = await readFile(path.join(previewRoot, "index.html"), "utf8");
  assertStandingHtml(previewHtml, standingBase);
  if (officialHtml.includes(standingBase)) {
    throw new Error("official index.html references the standing preview");
  }

  await assertNoSymlinks(previewRoot);
  const before = await fingerprintOutsidePreview(siteRoot);
  await rm(destination, { recursive: true, force: true });
  await cp(previewRoot, destination, { recursive: true });
  const after = await fingerprintOutsidePreview(siteRoot);
  if (!sameFingerprint(before, after)) {
    throw new Error("standing preview publish changed official site files");
  }
  assertStandingHtml(await readFile(path.join(destination, "index.html"), "utf8"), standingBase);
  return { productionBase, standingBase };
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (invokedDirectly) {
  const [siteDir, previewDir] = process.argv.slice(2);
  if (!siteDir || !previewDir) {
    console.error("usage: place-standing-preview.mjs <site-dir> <preview-build-dir>");
    process.exit(2);
  }
  placeStandingPreview(siteDir, previewDir).catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
