import { baselinePolicy, contentSecurityPolicy } from "../../core/headers.mjs";
import { html } from "../../core/html.mjs";
import { profile } from "../../data/profile.mjs";
import { languageSwitch, LANGUAGES, localized } from "./components.mjs";
import { copy, EMPLOYER, JOB_TITLE } from "./copy.mjs";
import { home } from "./pages/home.mjs";
import { impressum, notFound } from "./pages/legal.mjs";

const layout = ({ head, route }, body) => html`
  <html lang="${route.lang}">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="color-scheme" content="light dark">
      ${head}
      <link rel="preconnect" href="https://fonts.bunny.net" crossorigin>
      <link rel="stylesheet" href="https://fonts.bunny.net/css?family=inter:400,500,600,700,800,900|jetbrains-mono:400,500&display=swap">
      <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    </head>
    <body>
      <div class="glow glow--sky" aria-hidden="true"></div>
      <div class="glow glow--violet" aria-hidden="true"></div>
      <div class="glow glow--cyan" aria-hidden="true"></div>
      ${route.alternates && languageSwitch(route)}
      ${body}
    </body>
  </html>`;

// one route per language, linked to each other via hreflang alternates
const localizedRoutes = (path, build) => {
  const alternates = Object.fromEntries(LANGUAGES.map((lang) => [lang, localized(lang, path)]));
  return LANGUAGES.map((lang) => ({
    lang,
    path: alternates[lang],
    alternates,
    styles: ["main"],
    ...build(copy[lang]),
  }));
};

export default {
  origin: profile.sites.reinke,
  defaultLang: "en",
  author: profile.name,
  name: "reinke.ing",
  ogImage: { url: "/og.jpg", width: 1200, height: 630, alt: `${profile.name}, ${JOB_TITLE}` },
  staticDirs: ["public", "../../data/public"],
  styles: { main: "styles/main.css" },
  scripts: { home: "scripts/home.js" },
  headers: { "content-security-policy": contentSecurityPolicy(baselinePolicy) },
  jsonLd: () => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: JOB_TITLE,
    worksFor: { "@type": "Organization", name: EMPLOYER.name, url: EMPLOYER.url },
    url: profile.sites.reinke,
    email: `mailto:${profile.email}`,
    image: `${profile.sites.reinke}/photo.webp`,
    sameAs: [profile.github, profile.linkedin, profile.sites.xi72yow],
  }),
  layout,
  routes: [
    ...localizedRoutes("/", (t) => ({
      title: `${profile.name} - ${JOB_TITLE}`,
      description: `${profile.name} - ${JOB_TITLE}. ${t.catchphrase}`,
      scripts: ["home"],
      render: home,
    })),
    ...localizedRoutes("/impressum/", (t) => ({
      title: `Impressum | ${profile.name}`,
      description: t.legalDescription,
      render: impressum,
    })),
  ],
  notFound: {
    lang: "en",
    title: `404 | ${profile.name}`,
    description: "Page not found.",
    styles: ["main"],
    render: notFound,
  },
};
