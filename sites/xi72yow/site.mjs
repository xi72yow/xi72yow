import { baselinePolicy, contentSecurityPolicy } from "../../core/headers.mjs";
import { html } from "../../core/html.mjs";
import { profile } from "../../data/profile.mjs";
import { CATCHPHRASE, TAGLINE } from "./copy.mjs";
import { home } from "./pages/home.mjs";
import { impressum, notFound } from "./pages/legal.mjs";

const layout = ({ head, route }, body) => html`
  <html lang="${route.lang}">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      ${head}
      <link rel="preconnect" href="https://fonts.bunny.net" crossorigin>
      <link rel="stylesheet" href="https://fonts.bunny.net/css?family=inter:400,500,600,700,800|jetbrains-mono:400,500&display=swap">
      <link rel="preload" href="/assets/xi72yowde.ttf" as="font" type="font/ttf" crossorigin>
      <link rel="apple-touch-icon" sizes="180x180" href="/assets/favicon/apple-touch-icon.png">
      <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/favicon-32x32.png">
      <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon/favicon-16x16.png">
      <link rel="manifest" href="/assets/favicon/site.webmanifest">
      <link rel="mask-icon" href="/assets/favicon/safari-pinned-tab.svg" color="#af0069">
      <link rel="shortcut icon" href="/assets/favicon/favicon.ico">
      <meta name="msapplication-TileColor" content="#af0069">
      <meta name="theme-color" content="#222">
    </head>
    <body>
      <div id="seasonal" class="seasonal" aria-hidden="true"></div>
      <div class="backdrop" aria-hidden="true"></div>
      <div class="glow glow--magenta" aria-hidden="true"></div>
      <div class="glow glow--gold" aria-hidden="true"></div>
      <canvas id="slime" class="slime" width="57" height="111" aria-hidden="true"></canvas>
      ${body}
    </body>
  </html>`;

const page = (route) => ({ lang: "en", styles: ["main"], scripts: ["main"], ...route });

export default {
  origin: profile.sites.xi72yow,
  defaultLang: "en",
  author: profile.name,
  name: "xi72yow.de",
  ogImage: { url: "/assets/og.jpg", width: 1200, height: 630, alt: `${profile.alias} - ${TAGLINE}` },
  staticDirs: ["public", "../../data/public"],
  styles: { main: "styles/main.css" },
  scripts: { main: "scripts/main.js", home: "scripts/home.js" },
  headers: { "content-security-policy": contentSecurityPolicy(baselinePolicy) },
  jsonLd: () => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.alias,
    alternateName: profile.name,
    url: profile.sites.xi72yow,
    email: `mailto:${profile.email}`,
    image: `${profile.sites.xi72yow}/assets/avatar.webp`,
    sameAs: [profile.github, profile.linkedin, profile.sites.reinke],
  }),
  layout,
  routes: [
    page({
      path: "/",
      title: `${profile.alias} - ${TAGLINE}`,
      description: `${profile.alias} - ${TAGLINE}. ${CATCHPHRASE}`,
      scripts: ["main", "home"],
      render: home,
    }),
    page({
      path: "/impressum/",
      lang: "de",
      title: `Impressum | ${profile.alias}`,
      description: `Impressum und Kontakt von ${profile.name}.`,
      render: impressum,
    }),
  ],
  notFound: page({
    title: `404 | ${profile.alias}`,
    description: "Page not found.",
    render: notFound,
  }),
};
