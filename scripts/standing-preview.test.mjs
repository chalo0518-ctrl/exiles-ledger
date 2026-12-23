import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { placeStandingPreview } from "./place-standing-preview.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function writeSite(dir) {
  await mkdir(join(dir, "assets"), { recursive: true });
  await mkdir(join(dir, "pr-preview/pr-24"), { recursive: true });
  const root = [
    "<!doctype html>",
    '<base href="/exiles-ledger/" />',
    '<script src="/exiles-ledger/assets/index-official.js"></script>',
    "<title>流放手札 · Exile’s Ledger</title>",
  ].join("\n");
  await writeFile(join(dir, "index.html"), root);
  await writeFile(join(dir, "404.html"), root);
  await writeFile(join(dir, "assets/index-official.js"), "official\n");
  await writeFile(join(dir, "pr-preview/pr-24/index.html"), '<base href="/exiles-ledger/pr-preview/pr-24/" />\n');
  return root;
}

function standingHtml() {
  return [
    "<!doctype html>",
    '<base href="/exiles-ledger/preview/" />',
    '<script src="/exiles-ledger/preview/assets/index-standing.js"></script>',
    "<title>流放手札 · Exile’s Ledger</title>",
  ].join("\n");
}

describe("placeStandingPreview", () => {
  it("copies the standing build under preview/ and leaves official files untouched", async () => {
    const tmp = await mkdtemp(join(tmpdir(), "standing-preview-"));
    const site = join(tmp, "site");
    const preview = join(tmp, "preview-build");
    try {
      const root = await writeSite(site);
      await mkdir(join(preview, "assets"), { recursive: true });
      await writeFile(join(preview, "index.html"), standingHtml());
      await writeFile(join(preview, "404.html"), standingHtml());
      await writeFile(join(preview, "assets/index-standing.js"), "standing\n");
      const before = {
        index: sha256(await readFile(join(site, "index.html"))),
        missing: sha256(await readFile(join(site, "404.html"))),
        asset: sha256(await readFile(join(site, "assets/index-official.js"))),
        pr24: sha256(await readFile(join(site, "pr-preview/pr-24/index.html"))),
      };

      await placeStandingPreview(site, preview);

      assert.equal(sha256(await readFile(join(site, "index.html"))), before.index);
      assert.equal(sha256(await readFile(join(site, "404.html"))), before.missing);
      assert.equal(sha256(await readFile(join(site, "assets/index-official.js"))), before.asset);
      assert.equal(sha256(await readFile(join(site, "pr-preview/pr-24/index.html"))), before.pr24);
      assert.equal(await readFile(join(site, "index.html"), "utf8"), root);
      assert.match(await readFile(join(site, "preview/index.html"), "utf8"), /base href="\/exiles-ledger\/preview\/"/);
      assert.equal(await readFile(join(site, "preview/assets/index-standing.js"), "utf8"), "standing\n");
      await assert.rejects(readFile(join(site, "assets/index-standing.js")));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("replaces an older standing preview without rewriting the official root", async () => {
    const tmp = await mkdtemp(join(tmpdir(), "standing-preview-"));
    const site = join(tmp, "site");
    const preview = join(tmp, "preview-build");
    try {
      await writeSite(site);
      await mkdir(join(site, "preview/assets"), { recursive: true });
      await writeFile(join(site, "preview/index.html"), "<base href=\"/exiles-ledger/preview/\" />\nold\n");
      await writeFile(join(site, "preview/assets/old.js"), "old\n");
      const official = sha256(await readFile(join(site, "index.html")));
      await mkdir(join(preview, "assets"), { recursive: true });
      await writeFile(join(preview, "index.html"), standingHtml());
      await writeFile(join(preview, "assets/index-standing.js"), "next\n");

      await placeStandingPreview(site, preview);

      assert.equal(sha256(await readFile(join(site, "index.html"))), official);
      assert.match(await readFile(join(site, "preview/index.html"), "utf8"), /index-standing\.js/);
      await assert.rejects(readFile(join(site, "preview/assets/old.js")));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("refuses a preview build whose base is the official site", async () => {
    const tmp = await mkdtemp(join(tmpdir(), "standing-preview-"));
    const site = join(tmp, "site");
    const preview = join(tmp, "preview-build");
    try {
      const official = await writeSite(site);
      await mkdir(preview, { recursive: true });
      await writeFile(join(preview, "index.html"), '<base href="/exiles-ledger/" />\n');
      await assert.rejects(placeStandingPreview(site, preview), /standing preview base/);
      assert.equal(await readFile(join(site, "index.html"), "utf8"), official);
      await assert.rejects(readFile(join(site, "preview/index.html")));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("refuses a preview asset that would load from the official path", async () => {
    const tmp = await mkdtemp(join(tmpdir(), "standing-preview-"));
    const site = join(tmp, "site");
    const preview = join(tmp, "preview-build");
    try {
      const official = await writeSite(site);
      await mkdir(preview, { recursive: true });
      await writeFile(
        join(preview, "index.html"),
        '<base href="/exiles-ledger/preview/" />\n<script src="/exiles-ledger/assets/index-official.js"></script>\n',
      );
      await assert.rejects(placeStandingPreview(site, preview), /official path/);
      assert.equal(await readFile(join(site, "index.html"), "utf8"), official);
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });
});

describe("pages workflow", () => {
  it("builds the standing preview from this main checkout into preview/", async () => {
    const pages = await readFile(join(repoRoot, ".github/workflows/pages.yml"), "utf8");
    const previewBaseBuild = 'PAGES_BASE="/${GITHUB_REPOSITORY#*/}/preview/" pnpm build';
    const preserveOfficial = "mv apps/web/dist official-site";
    const placeCommand = "place-standing-preview.mjs official-site apps/web/dist";
    const restoreOfficial = "mv official-site apps/web/dist";

    assert.equal(pages.match(/uses: actions\/checkout@v4/g)?.length, 1);
    assert.doesNotMatch(pages, /preview\/site/);
    assert.doesNotMatch(pages, /working-directory:\s*standing-preview/);
    assert.match(
      pages,
      /for route in showcase early early\/chapters endgame\/waystones endgame\/tablets endgame\/crafting; do\s+mkdir -p "\$route"\s+cp index\.html "\$route\/index\.html"/,
    );
    assert.match(pages, /name: Add preview module entry points\r?\n\s+working-directory: apps\/web\/dist/);
    assert.ok(pages.includes('grep -F "base href=\\"/${repo}/\\"" apps/web/dist/index.html'));

    const officialBuild = pages.slice(pages.indexOf("name: Build"), pages.indexOf("name: Keep production base"));
    assert.match(officialBuild, /pnpm build/);
    assert.match(officialBuild, /GITHUB_PAGES: "true"/);
    assert.doesNotMatch(officialBuild, /PAGES_BASE/);

    const overlayAt = pages.indexOf("pages-site.sh overlay");
    const baseCheckAt = pages.indexOf("name: Keep production base");
    const moveAt = pages.indexOf(preserveOfficial);
    const standingBuildAt = pages.indexOf(previewBaseBuild);
    const entryAt = pages.indexOf("name: Add preview module entry points");
    const placeAt = pages.indexOf(placeCommand);
    const restoreAt = pages.indexOf(restoreOfficial);
    const publishAt = pages.indexOf("pages-site.sh publish");
    const uploadAt = pages.lastIndexOf("path: apps/web/dist");
    assert.ok(baseCheckAt !== -1 && overlayAt > baseCheckAt, "check the official base before overlaying previews");
    assert.ok(moveAt > overlayAt, "keep the official tree, including overlaid previews, before the second build");
    assert.ok(standingBuildAt > moveAt, "the standing build is a second build of this checkout");
    assert.ok(entryAt > standingBuildAt && placeAt > entryAt, "copy preview module entry points before placing the build");
    assert.ok(restoreAt > placeAt && publishAt > restoreAt && uploadAt > restoreAt, "publish the combined tree");

    const standing = pages.slice(pages.indexOf("name: Build standing preview from this checkout"), publishAt);
    assert.match(standing, /pnpm build/);
    assert.doesNotMatch(standing, /pnpm install/);
    assert.doesNotMatch(standing, /actions\/checkout/);
    assert.equal(standing.split(previewBaseBuild).length - 1, 1);
  });

  it("keeps pull request deploys from removing the standing preview", async () => {
    const deploy = await readFile(join(repoRoot, ".github/workflows/preview-deploy.yml"), "utf8");
    assert.match(deploy, /rm -rf "\$site\/pr-preview\/pr-\$PR_NUMBER"/);
    assert.match(deploy, /base href=\\"\/\$\{repo\}\/preview\/\\"/);
    assert.doesNotMatch(deploy, /rm -rf "\$site\/preview"/);
  });
});
