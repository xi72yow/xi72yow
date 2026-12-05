import { html, escape, raw } from "./html.mjs";

const OG_LOCALES = { en: "en_US", de: "de_DE" };

const absolute = (site, path) => new URL(path, site.origin).href;

const alternatesOf = (route) => Object.entries(route.alternates ?? {});

export function seoHead(site, route) {
  const url = absolute(site, route.path);
  const image = site.ogImage && absolute(site, site.ogImage.url);
  const alternates = alternatesOf(route);
  const defaultAlternate = route.alternates?.[site.defaultLang];
  const jsonLd = site.jsonLd?.(route);

  return html`
    <title>${route.title}</title>
    <meta name="description" content="${route.description}">
    <meta name="author" content="${site.author}">
    ${route.indexed === false ? html`<meta name="robots" content="noindex">` : html`<link rel="canonical" href="${url}">`}
    ${alternates.map(([lang, path]) => html`<link rel="alternate" hreflang="${lang}" href="${absolute(site, path)}">`)}
    ${defaultAlternate && html`<link rel="alternate" hreflang="x-default" href="${absolute(site, defaultAlternate)}">`}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${site.name}">
    <meta property="og:title" content="${route.title}">
    <meta property="og:description" content="${route.description}">
    <meta property="og:url" content="${url}">
    <meta property="og:locale" content="${OG_LOCALES[route.lang]}">
    ${alternates
      .filter(([lang]) => lang !== route.lang)
      .map(([lang]) => html`<meta property="og:locale:alternate" content="${OG_LOCALES[lang]}">`)}
    ${image && html`
      <meta property="og:image" content="${image}">
      <meta property="og:image:width" content="${site.ogImage.width}">
      <meta property="og:image:height" content="${site.ogImage.height}">
      <meta property="og:image:alt" content="${site.ogImage.alt}">
      <meta name="twitter:card" content="summary_large_image">
      <meta name="twitter:image" content="${image}">
      <meta name="twitter:image:alt" content="${site.ogImage.alt}">`}
    <meta name="twitter:title" content="${route.title}">
    <meta name="twitter:description" content="${route.description}">
    ${jsonLd && html`<script type="application/ld+json">${raw(JSON.stringify(jsonLd).replace(/</g, "\\u003c"))}</script>`}`;
}

export function sitemap(site, routes) {
  const entries = routes
    .filter((route) => route.indexed !== false)
    .map((route) => {
      const links = alternatesOf(route).map(
        ([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escape(absolute(site, path))}"/>`,
      );
      return `<url><loc>${escape(absolute(site, route.path))}</loc>${links.join("")}</url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
}

export const robots = (site) => `User-agent: *
Allow: /

Sitemap: ${absolute(site, "/sitemap.xml")}
`;
