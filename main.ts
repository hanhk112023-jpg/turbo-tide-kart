import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const SCHEMA_VERSION = "makefun.dossier.v1";
const GAME_SLUG = "turbo-tide-kart";
const GAME_TITLE = "Turbo Tide Kart";
const GAME_TAGLINE = "Sunlit 8-kart coastal circuit racer with drift mini-turbos and lagoon power-ups.";
const PINNED_GENERATED_AT = "1970-01-01T00:00:00.000Z";

interface ImageEntry {
  id: string;
  filename: string;
  path: string;
  mimeType: string;
  bytes: number;
  width: number | null;
  height: number | null;
  sha256: string;
  alt: string;
}

interface CoverEntry {
  kind: "image" | "html";
  path: string;
  mimeType: string;
  bytes: number;
  title: string;
  width?: number | null;
  height?: number | null;
  alt: string;
}

interface Dossier {
  schema: string;
  slug: string;
  title: string;
  generatedAt: string;
  cover: CoverEntry;
  images: ImageEntry[];
  text: {
    title: string;
    tagline: string;
    summary: string;
    readme: string;
    controls: string;
    features: string[];
    howToPlay: string;
  };
  game: {
    entrypoint: string;
    htmlPath: string | null;
    bytes: number;
    lines: number;
    sha256: string | null;
    hasCanvas: boolean;
  };
  warnings: string[];
}

const IMAGE_EXTENSIONS: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const SCREENSHOT_DIRS = ["screenshots", path.join("assets", "screenshots"), "media"];

function ensureDirectory(targetDir: string): boolean {
  try {
    fs.mkdirSync(targetDir, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

function resolveOutputDir(entryDir: string, warnings: string[]): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  if (envDir) {
    const resolved = path.resolve(envDir);
    if (ensureDirectory(resolved)) return resolved;
    warnings.push(`Could not create MAKEFUN_OUTPUT_DIR (${resolved}); falling back to local output/.`);
  } else {
    const defaultDir = "/output";
    if (ensureDirectory(defaultDir)) return defaultDir;
    warnings.push(`Default /output is not writable; falling back to local output/.`);
  }

  const fallback = path.join(entryDir, "output");
  ensureDirectory(fallback);
  return fallback;
}

function readTextSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

function readBufferSafe(filePath: string): Buffer | null {
  try {
    return fs.readFileSync(filePath);
  } catch {
    return null;
  }
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function parseImageDimensions(buf: Buffer, mimeType: string): { width: number | null; height: number | null } {
  try {
    if (mimeType === "image/png" && buf.length >= 24) {
      const pngSig = buf.subarray(0, 8).toString("hex");
      if (pngSig === "89504e470d0a1a0a") {
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      }
    }
    if (mimeType === "image/gif" && buf.length >= 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    if (mimeType === "image/jpeg" && buf.length >= 4) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const segLen = buf.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        offset += 2 + segLen;
      }
    }
  } catch {
    return { width: null, height: null };
  }
  return { width: null, height: null };
}

function compareDirentNames(a: fs.Dirent, b: fs.Dirent): number {
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

function collectScreenshotFiles(entryDir: string): string[] {
  const seen = new Set<string>();
  const results: string[] = [];

  for (const relDir of SCREENSHOT_DIRS) {
    const absDir = path.join(entryDir, relDir);
    if (!fs.existsSync(absDir)) continue;
    try {
      const entries = fs.readdirSync(absDir, { withFileTypes: true }).sort(compareDirentNames);
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (!(ext in IMAGE_EXTENSIONS)) continue;
        const full = path.join(absDir, entry.name);
        if (!seen.has(full)) {
          seen.add(full);
          results.push(full);
        }
      }
    } catch {
      continue;
    }
  }

  // Also check top-level cover/screenshot image files if present.
  try {
    const rootEntries = fs.readdirSync(entryDir, { withFileTypes: true }).sort(compareDirentNames);
    for (const entry of rootEntries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!(ext in IMAGE_EXTENSIONS)) continue;
      const full = path.join(entryDir, entry.name);
      if (!seen.has(full)) {
        seen.add(full);
        results.push(full);
      }
    }
  } catch {
    // Ignore unreadable root listings.
  }

  return results;
}

function buildAltText(filename: string): string {
  const stem = path.basename(filename, path.extname(filename)).replace(/[-_]+/g, " ").trim();
  return stem ? `${GAME_TITLE} — ${stem}` : `${GAME_TITLE} screenshot`;
}

function extractSummary(readme: string | null): string {
  if (!readme) {
    return `${GAME_TAGLINE} Race 3 laps against 7 AI opponents, chain drift mini-turbos, and trigger boosts, bananas, shells, and stars.`;
  }
  const paragraphs = readme
    .split(/\r?\n\r?\n/)
    .map((block) => block.trim())
    .filter((block) => block && !block.startsWith("#") && !block.startsWith("```") && !block.startsWith("|"));
  return paragraphs[0] || GAME_TAGLINE;
}

function writeJsonAtomic(targetPath: string, payload: Dossier): void {
  const json = `${JSON.stringify(payload, null, 2)}\n`;
  const tempPath = `${targetPath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tempPath, json, "utf8");
    fs.renameSync(tempPath, targetPath);
  } catch {
    try {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    } catch {
      // Ignore cleanup failure.
    }
    fs.writeFileSync(targetPath, json, "utf8");
  }
}

function buildDossier(): number {
  const warnings: string[] = [];
  const entryDir = path.dirname(fileURLToPath(import.meta.url));
  const outputDir = resolveOutputDir(entryDir, warnings);

  // Read and stage game/index.html.
  const htmlSourcePath = path.join(entryDir, "game", "index.html");
  const htmlBuffer = readBufferSafe(htmlSourcePath);
  let stagedHtmlPath: string | null = null;
  let htmlText = "";

  if (htmlBuffer) {
    htmlText = htmlBuffer.toString("utf8");
    const destHtmlDir = path.join(outputDir, "game");
    if (ensureDirectory(destHtmlDir)) {
      const destHtmlPath = path.join(destHtmlDir, "index.html");
      try {
        fs.writeFileSync(destHtmlPath, htmlBuffer);
        stagedHtmlPath = "game/index.html";
      } catch (err) {
        warnings.push(`Failed to copy game/index.html to output: ${err instanceof Error ? err.message : String(err)}`);
      }
    } else {
      warnings.push("Failed to create output/game directory.");
    }
  } else {
    warnings.push(`Missing game HTML entrypoint at ${htmlSourcePath}.`);
  }

  // Read optional README.md.
  const readmePath = path.join(entryDir, "README.md");
  const readmeText = readTextSafe(readmePath);
  if (!readmeText) {
    warnings.push("README.md not found; using built-in summary text.");
  }

  // Read and copy screenshots if present.
  const screenshotFiles = collectScreenshotFiles(entryDir);
  const images: ImageEntry[] = [];
  if (screenshotFiles.length > 0) {
    const destImagesDir = path.join(outputDir, "images");
    const hasImagesDir = ensureDirectory(destImagesDir);

    screenshotFiles.forEach((srcPath, index) => {
      const buf = readBufferSafe(srcPath);
      if (!buf) {
        warnings.push(`Skipped unreadable screenshot: ${srcPath}`);
        return;
      }
      const ext = path.extname(srcPath).toLowerCase();
      const mimeType = IMAGE_EXTENSIONS[ext] || "application/octet-stream";
      const rawName = path.basename(srcPath).replace(/[^a-zA-Z0-9._-]+/g, "-");
      const filename = rawName || `screenshot-${index + 1}${ext}`;
      let relPath = path.relative(entryDir, srcPath).replace(/\\/g, "/");

      if (hasImagesDir) {
        try {
          fs.writeFileSync(path.join(destImagesDir, filename), buf);
          relPath = `images/${filename}`;
        } catch {
          warnings.push(`Could not copy screenshot ${filename} into output/images.`);
        }
      }

      const dims = parseImageDimensions(buf, mimeType);
      images.push({
        id: `img-${index + 1}`,
        filename,
        path: relPath,
        mimeType,
        bytes: buf.length,
        width: dims.width,
        height: dims.height,
        sha256: sha256Hex(buf),
        alt: buildAltText(filename),
      });
    });
  }

  // Select cover image when screenshots exist; otherwise reference game/index.html.
  const preferredCover =
    images.find((img) => /(cover|hero|title|banner|01)/i.test(img.filename)) || images[0] || null;

  const cover: CoverEntry = preferredCover
    ? {
        kind: "image",
        path: preferredCover.path,
        mimeType: preferredCover.mimeType,
        bytes: preferredCover.bytes,
        title: GAME_TITLE,
        width: preferredCover.width,
        height: preferredCover.height,
        alt: preferredCover.alt,
      }
    : {
        kind: "html",
        path: stagedHtmlPath || "game/index.html",
        mimeType: "text/html",
        bytes: htmlBuffer ? htmlBuffer.length : 0,
        title: GAME_TITLE,
        alt: `${GAME_TITLE} playable HTML5 canvas entry`,
      };

  const dossier: Dossier = {
    schema: SCHEMA_VERSION,
    slug: GAME_SLUG,
    title: GAME_TITLE,
    generatedAt: PINNED_GENERATED_AT,
    cover,
    images,
    text: {
      title: GAME_TITLE,
      tagline: GAME_TAGLINE,
      summary: extractSummary(readmeText),
      readme: readmeText ?? "",
      controls: "WASD / Arrow keys to drive, Shift / Z to drift and charge mini-turbo, Space / E to use item, R to restart, M to mute audio.",
      features: [
        "8-kart closed coastal circuit (player + 7 AI rivals with mild rubber-banding)",
        "3-lap race with checkpoint validation, start countdown, and launch boost",
        "3-tier drift mini-turbo system (Mini, Super, Ultra) with spark cues",
        "Item boxes with roulette roll: Boost, Banana, Shell, and Star",
        "Live minimap, position/lap/time HUD, start screen kart selector, and podium",
        "Procedural Web Audio sound effects with mute toggle",
      ],
      howToPlay: "Open game/index.html in a modern browser, pick one of the 8 karts, and press Start Race. Finish 3 laps first using drift turbos, boost pads, and item crates.",
    },
    game: {
      entrypoint: "game/index.html",
      htmlPath: stagedHtmlPath,
      bytes: htmlBuffer ? htmlBuffer.length : 0,
      lines: htmlText ? htmlText.split(/\r?\n/).length : 0,
      sha256: htmlBuffer ? sha256Hex(htmlBuffer) : null,
      hasCanvas: /<canvas[\s>]/i.test(htmlText),
    },
    warnings,
  };

  const dossierPath = path.join(outputDir, "dossier.json");
  writeJsonAtomic(dossierPath, dossier);

  console.log(
    `[turbo-tide-kart] wrote ${dossierPath} (html=${dossier.game.bytes}B, images=${images.length}, warnings=${warnings.length})`
  );
  return 0;
}

try {
  const code = buildDossier();
  process.exitCode = code;
} catch (err) {
  console.error(`[turbo-tide-kart] unexpected error recovered: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 0;
}
