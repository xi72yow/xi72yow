import { html } from "../../core/html.mjs";
import { icons } from "../../core/icons.mjs";
import { profile } from "../../data/profile.mjs";
import { copy } from "./copy.mjs";

export const LANGUAGES = ["en", "de"];

export const localized = (lang, path) => (lang === "en" ? path : `/${lang}${path}`);

const external = html`target="_blank" rel="noopener noreferrer"`;

export const sectionHeading = (title, subtitle) => html`
  <header class="heading">
    <h2>${title}</h2>
    <p>${subtitle}</p>
  </header>`;

export function languageSwitch(route) {
  return html`
    <nav class="language-switch" aria-label="Language">
      ${Object.entries(route.alternates ?? {}).map(([lang, path]) =>
        lang === route.lang
          ? html`<span aria-current="page">${lang}</span>`
          : html`<a href="${path}" hreflang="${lang}" lang="${lang}" title="${copy[lang].languageName}">${lang}</a>`,
      )}
    </nav>`;
}

const projectMedia = ({ name, image, video }, t) => {
  if (video) {
    return html`
      <button type="button" class="card__media card__video" data-video-src="${video}" aria-label="${name}: ${t.playVideo}">
        ${image ? html`<img src="${image}" alt="" loading="lazy">` : html`<span class="card__placeholder">${name}</span>`}
        <span class="card__play">
          ${icons.play("card__play-icon")}
          <span>${t.playVideo}</span>
        </span>
      </button>`;
  }
  return image && html`<div class="card__media"><img src="${image}" alt="${name} screenshot" loading="lazy"></div>`;
};

export const projectCard = (project, lang) => {
  const t = copy[lang];
  return html`
    <article class="card">
      ${projectMedia(project, t)}
      <div class="card__body">
        <div class="card__title">
          <a href="${project.url}" class="card__name" ${external}>${project.name}</a>
          ${project.fork && html`<span class="pill">fork</span>`}
          <a href="${project.url}" class="card__repo" ${external} aria-label="${t.viewOnGitHub(project.name)}">${icons.github("icon")}</a>
        </div>
        <p class="card__description">${project.description[lang]}</p>
        <ul class="badges" aria-label="Tech stack">
          ${project.stack.map((tech) => html`<li class="badge" data-tech="${tech}">${tech}</li>`)}
        </ul>
      </div>
    </article>`;
};

export const footer = (lang) => html`
  <footer class="footer">
    <div class="footer__inner">
      <nav class="footer__social" aria-label="Profiles">
        <a href="${profile.github}" ${external} aria-label="GitHub">${icons.github("icon")}</a>
        <a href="${profile.linkedin}" ${external} aria-label="LinkedIn">${icons.linkedin("icon")}</a>
        <a href="mailto:${profile.email}" aria-label="Email">${icons.mail("icon")}</a>
      </nav>
      <nav class="footer__links" aria-label="Site">
        <span>${profile.name} · reinke.ing</span>
        <span aria-hidden="true">·</span>
        <a href="${profile.sites.xi72yow}" ${external}>xi72yow.de</a>
        <span aria-hidden="true">·</span>
        <a href="${localized(lang, "/impressum/")}">Impressum</a>
      </nav>
    </div>
  </footer>`;

export const backLink = (lang) =>
  html`<a href="${localized(lang, "/")}" class="back-link">${icons.chevronLeft("icon-sm")} ${copy[lang].back}</a>`;
