import { build as esbuild } from "esbuild";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, constants as zlib, gzipSync } from "node:zlib";
import { html, render } from "./html.mjs";
import { robots, seoHead, sitemap } from "./seo.mjs";

const REPO_ROOT = resolve(import.meta.dirname, "..");
const ASSET_PREFIX = "/_/";
const COMPRESSIBLE = new Set([".html", ".css", ".js", ".svg", ".xml", ".txt", ".json", ".webmanifest", ".ico", ".ttf"]);

// css url("/assets/...") points at static files served as-is, not at modules to bundle
const rootRelativeUrlsAsExternal = {
  name: "root-relative-urls",
  setup(build) {
    build.onResolve({ filter: /^\// }, ({ path, kind }) => (kind === "url-token" ? { path, external: true } : undefined));
  },
};

async function bundle(siteDir, site, publicDir) {
  const entries = [
    ...Object.entries(site.styles ?? {}).map(([name, file]) => ({ kind: "style", name, file })),
    ...Object.entries(site.scripts ?? {}).map(([name, file]) => ({ kind: "script", name, file })),
  ];
  const { metafile } = await esbuild({
    entryPoints: entries.map(({ kind, name, file }) => ({ in: join(siteDir, file), out: `${kind}-${name}` })),
    absWorkingDir: REPO_ROOT,
    outdir: join(publicDir, ASSET_PREFIX),
    entryNames: "[name]-[hash]",
    chunkNames: "chunk-[hash]",
    bundle: true,
    splitting: true,
    format: "esm",
    minify: true,
    target: "es2022",
    legalComments: "none",
    plugins: [rootRelativeUrlsAsExternal],
    metafile: true,
    logLevel: "warning",
  });

  const urlOf = (outputPath) => "/" + relative(publicDir, resolve(REPO_ROOT, outputPath)).split("\\").join("/");
  const assets = { style: {}, script: {} };
  for (const [outputPath, output] of Object.entries(metafile.outputs)) {
    const entry = entries.find(({ file }) => output.entryPoint && resolve(REPO_ROOT, output.entryPoint) === join(siteDir, file));
    if (!entry) continue;
    assets[entry.kind][entry.name] = {
      url: urlOf(outputPath),
      imports: output.imports.filter(({ kind }) => kind === "import-statement").map(({ path }) => urlOf(path)),
    };
  }
  return assets;
}

function assetTags(assets, route) {
  const lookup = (kind, name) => {
    const asset = assets[kind][name];
    if (!asset) throw new Error(`route ${route.path} references unknown ${kind} "${name}"`);
    return asset;
  };
  const styles = (route.styles ?? []).map((name) => lookup("style", name));
  const scripts = (route.scripts ?? []).map((name) => lookup("script", name));
  const preloads = [...new Set(scripts.flatMap(({ imports }) => imports))];
  return html`
    ${styles.map(({ url }) => html`<link rel="stylesheet" href="${url}">`)}
    ${preloads.map((url) => html`<link rel="modulepreload" href="${url}">`)}
    ${scripts.map(({ url }) => html`<script type="module" src="${url}"></script>`)}`;
}

const outputFileOf = (path) => (path.endsWith("/") ? `${path}index.html` : path);

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

async function precompress(publicDir) {
  for await (const file of walk(publicDir)) {
    if (!COMPRESSIBLE.has(extname(file))) continue;
    const content = await readFile(file);
    const variants = {
      ".br": brotliCompressSync(content, { params: { [zlib.BROTLI_PARAM_QUALITY]: zlib.BROTLI_MAX_QUALITY } }),
      ".gz": gzipSync(content, { level: zlib.Z_BEST_COMPRESSION }),
    };
    for (const [suffix, compressed] of Object.entries(variants)) {
      if (compressed.length < content.length) await writeFile(file + suffix, compressed);
    }
  }
}

// only whitespace spanning a line break is template indentation; same-line spaces may be meaningful
function minifyHtml(markup) {
  return markup.replace(/>\s*\n\s*</g, "><").replace(/\n\s+/g, "\n").trim() + "\n";
}

export async function buildSite(siteDir) {
  siteDir = resolve(siteDir);
  const { default: site } = await import(pathToFileURL(join(siteDir, "site.mjs")).href);
  const outDir = join(REPO_ROOT, "dist", basename(siteDir));
  const publicDir = join(outDir, "public");

  await rm(outDir, { recursive: true, force: true });
  await mkdir(publicDir, { recursive: true });
  for (const dir of site.staticDirs ?? []) await cp(join(siteDir, dir), publicDir, { recursive: true });

  const assets = await bundle(siteDir, site, publicDir);
  const pages = [...site.routes, { ...site.notFound, path: "/404.html", indexed: false }];

  for (const route of pages) {
    const ctx = { site, route, head: html`${seoHead(site, route)}${assetTags(assets, route)}` };
    const file = join(publicDir, outputFileOf(route.path));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, minifyHtml("<!doctype html>\n" + render(site.layout(ctx, route.render(ctx)))));
  }

  await writeFile(join(publicDir, "sitemap.xml"), sitemap(site, site.routes));
  await writeFile(join(publicDir, "robots.txt"), robots(site));
  await writeFile(join(outDir, "server.json"), JSON.stringify({ headers: site.headers ?? {} }, null, 2));
  await precompress(publicDir);
  return outDir;
}

if (import.meta.main) {
  const siteDirs = process.argv.slice(2);
  if (!siteDirs.length) {
    console.error("usage: node core/build.mjs <site-dir>...");
    process.exit(1);
  }
  for (const siteDir of siteDirs) {
    const started = performance.now();
    const outDir = await buildSite(siteDir);
    console.log(`built ${relative(process.cwd(), outDir)} in ${Math.round(performance.now() - started)} ms`);
  }
}
