import { html } from "../../../core/html.mjs";
import { icons } from "../../../core/icons.mjs";
import { about } from "../../../data/about.mjs";
import { languages } from "../../../data/languages.mjs";
import { profile } from "../../../data/profile.mjs";
import { projects } from "../../../data/projects.mjs";
import { footer, projectCard, sectionHeading } from "../components.mjs";
import { copy, EMPLOYER, JOB_TITLE } from "../copy.mjs";

const hero = (t) => html`
  <section class="section hero">
    <div class="hero__text">
      <p class="hero__greeting fade-in fade-in--1">${t.greeting}</p>
      <h1 class="hero__name fade-in fade-in--2">${profile.name}</h1>
      <p class="hero__title fade-in fade-in--3">${JOB_TITLE}</p>
      <a href="${EMPLOYER.url}" class="hero__employer fade-in fade-in--3" target="_blank" rel="noopener noreferrer" aria-label="${JOB_TITLE} @ ${EMPLOYER.name}">
        <span aria-hidden="true">@</span>
        <picture>
          <source srcset="/attek-logo-dark.webp" media="(prefers-color-scheme: dark)">
          <img src="/attek-logo.webp" alt="${EMPLOYER.name}" width="969" height="256">
        </picture>
      </a>
      <p class="hero__catchphrase fade-in fade-in--3">${t.catchphrase}</p>
      <div class="hero__actions fade-in fade-in--4">
        <a href="mailto:${profile.email}" class="button button--primary">${icons.mail("icon-sm")} ${t.getInTouch}</a>
        <a href="#projects" class="button button--outline">${t.viewProjects} ${icons.chevronDown("icon-sm")}</a>
      </div>
    </div>
    <img class="hero__photo fade-in fade-in--3" src="/photo.webp" alt="${profile.name}" width="800" height="1064" fetchpriority="high">
  </section>`;

const projectsSection = (t, lang) => html`
  <section id="projects" class="section">
    ${sectionHeading(t.projects, t.projectsSubtitle)}
    <div class="projects">${projects.filter(({ featured }) => featured).map((project) => projectCard(project, lang))}</div>
  </section>`;

const aboutSection = (t, lang) => html`
  <section id="about" class="section section--ruled">
    ${sectionHeading(t.about, t.aboutSubtitle)}
    <div class="about">
      <div class="about__text">${about[lang].map((paragraph) => html`<p>${paragraph}</p>`)}</div>
      <div class="languages">
        <h3 class="label">Code</h3>
        <div class="languages__bar">
          ${languages.map(
            ({ name, percentage, color }) =>
              html`<div class="languages__segment" style="--share: ${percentage}%; --color: ${color}" title="${name}: ${percentage}%"></div>`,
          )}
        </div>
        <ul class="languages__legend">
          ${languages.map(
            ({ name, percentage, color }) => html`
              <li class="languages__item">
                <span class="languages__swatch" style="--color: ${color}"></span>
                <span class="languages__name">${name}</span>
                <span class="languages__share">${percentage}%</span>
              </li>`,
          )}
        </ul>
      </div>
    </div>
  </section>`;

export const home = ({ route }) => {
  const t = copy[route.lang];
  return html`
    <main>${hero(t)}${projectsSection(t, route.lang)}${aboutSection(t, route.lang)}</main>
    ${footer(route.lang)}`;
};
