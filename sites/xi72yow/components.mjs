import { html } from "../../core/html.mjs";
import { icons } from "../../core/icons.mjs";
import { profile } from "../../data/profile.mjs";
import { quotes } from "./quotes.mjs";

export const glitchHeadline = (title, subtitle) => html`
  <header class="headline">
    <h2 class="glitch" data-text="${title}">${title}</h2>
    <p class="secondary">${subtitle}</p>
  </header>`;

const projectMedia = ({ name, image, video }) => {
  if (video) {
    return html`
      <button type="button" class="card__media card__video" data-video-src="${video}" aria-label="Play ${name} video, loads from GitHub">
        ${image ? html`<img src="${image}" alt="" loading="lazy">` : html`<span class="card__placeholder">${name}</span>`}
        <span class="card__play">
          ${icons.play("card__play-icon")}
          <span>Click loads video from GitHub</span>
        </span>
      </button>`;
  }
  return image && html`<div class="card__media"><img src="${image}" alt="${name} screenshot" loading="lazy"></div>`;
};

export const projectCard = (project) => html`
  <article class="card">
    ${projectMedia(project)}
    <div class="card__body">
      <div class="card__title">
        <a href="${project.url}" class="card__name" target="_blank" rel="noopener noreferrer">${project.name}</a>
        ${project.fork && html`<span class="pill">fork</span>`}
        <a href="${project.url}" class="card__repo" target="_blank" rel="noopener noreferrer" aria-label="View ${project.name} on GitHub">${icons.github("icon")}</a>
      </div>
      <p class="card__description">${project.description.casual ?? project.description.en}</p>
      <ul class="badges" aria-label="Tech stack">
        ${project.stack.map((tech) => html`<li class="badge" data-tech="${tech}">${tech}</li>`)}
      </ul>
    </div>
  </article>`;

export function footer() {
  const [film, line] = quotes[Math.floor(Math.random() * quotes.length)];
  return html`
    <footer class="footer">
      <div class="divider"></div>
      <div class="footer__inner">
        <img class="footer__logo" src="/assets/logo_ani.svg" alt="${profile.alias}" width="160" height="160">
        <figure class="footer__quote">
          <blockquote>“${line}”</blockquote>
          <figcaption>- ${film}</figcaption>
        </figure>
        <div class="footer__bar">
          <nav class="footer__social" aria-label="Profiles">
            <a href="${profile.github}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icons.github("icon")}</a>
            <a href="${profile.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${icons.linkedin("icon")}</a>
            <a href="mailto:${profile.email}" aria-label="Email">${icons.mail("icon")}</a>
          </nav>
          <nav class="footer__links" aria-label="Site">
            <span>${profile.alias} · xi72yow.de</span>
            <span aria-hidden="true">·</span>
            <a href="${profile.sites.reinke}" target="_blank" rel="noopener noreferrer">reinke.ing</a>
            <span aria-hidden="true">·</span>
            <a href="/impressum/">Impressum</a>
          </nav>
        </div>
      </div>
    </footer>`;
}

export const backLink = () => html`<a href="/" class="back-link">${icons.chevronLeft("icon-sm")} Back</a>`;
