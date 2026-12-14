import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const buildId =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ||
  process.env.VERCEL_DEPLOYMENT_ID ||
  new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

const swPath = path.join(root, "public", "sw.js");
if (fs.existsSync(swPath)) {
  const swContent = fs.readFileSync(swPath, "utf8");
  const updatedSw = swContent.replace(
    /const CACHE_VERSION = "[^"]*";/,
    `const CACHE_VERSION = "nissi-os-${buildId}";`
  );
  fs.writeFileSync(swPath, updatedSw, "utf8");
}

const manifestPath = path.join(root, "public", "manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.version = buildId;
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
}

console.log(`[stamp-pwa] Stamped PWA build version: ${buildId}`);
