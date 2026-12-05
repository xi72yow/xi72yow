import { html } from "../../../core/html.mjs";
import { icons } from "../../../core/icons.mjs";
import { about } from "../../../data/about.mjs";
import { languages } from "../../../data/languages.mjs";
import { profile } from "../../../data/profile.mjs";
import { projects } from "../../../data/projects.mjs";
import { footer, glitchHeadline, projectCard } from "../components.mjs";
import { CATCHPHRASE, TAGLINE } from "../copy.mjs";

const hero = () => html`
  <section class="section hero">
    <div class="hero__text">
      <p id="hero-greeting" class="hero__greeting fade-in fade-in--1">heydidudi my friend!</p>
      <h1 class="fade-in fade-in--2">
        <img class="hero__logo" src="/assets/logo.webp" alt="${profile.alias}" width="600" height="162">
      </h1>
      <p class="hero__tagline fade-in fade-in--3">${TAGLINE}</p>
      <p class="hero__catchphrase fade-in fade-in--3">${CATCHPHRASE}</p>
      <div class="hero__actions fade-in fade-in--4">
        <a href="mailto:${profile.email}" class="button button--primary">${icons.mail("icon-sm")} Get in touch</a>
        <a href="#projects" class="button button--outline">View projects ${icons.chevronDown("icon-sm")}</a>
      </div>
    </div>
    <img class="hero__avatar fade-in fade-in--3" src="/assets/avatar.webp" alt="${profile.alias} mascot" width="800" height="1020">
  </section>`;

const projectsSection = () => html`
  <section id="projects" class="section">
    ${glitchHeadline("Projects", "Open-source work and side projects")}
    <div class="projects">${projects.map(projectCard)}</div>
  </section>`;

const aboutSection = () => html`
  <section id="about" class="section">
    <div class="divider about__divider"></div>
    ${glitchHeadline("About", "Background and stats")}
    <div class="about">
      <div class="about__text">${about.casual.map((paragraph) => html`<p>${paragraph}</p>`)}</div>
      <div class="languages">
        <h3 class="label">Code</h3>
        <div class="languages__bar">
          ${languages.map(
            ({ name, percentage, color }) =>
              html`<div class="languages__segment" data-share="${percentage}" style="--share: ${percentage}%; --color: ${color}" title="${name}: ${percentage}%"></div>`,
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

export const home = () => html`
  <main>${hero()}${projectsSection()}${aboutSection()}</main>
  ${footer()}`;
