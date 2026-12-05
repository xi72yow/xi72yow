import { html } from "../../../core/html.mjs";
import { profile } from "../../../data/profile.mjs";
import { backLink, footer } from "../components.mjs";
import { copy } from "../copy.mjs";

export const impressum = ({ route }) => {
  const t = copy[route.lang];
  return html`
    <main class="prose">
      ${backLink(route.lang)}
      <h1>Impressum</h1>
      <section>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>${[profile.name, ...profile.address].map((line, i) => html`${i > 0 && html`<br>`}${line}`)}</p>
      </section>
      <section>
        <h2>${t.contact}</h2>
        <p>E-Mail: <a href="mailto:${profile.email}" class="accent-link">${profile.email}</a></p>
      </section>
      <section>
        <h2>${t.disclaimer}</h2>
        ${t.liability.map(([label, text]) => html`<p><strong>${label}</strong> ${text}</p>`)}
      </section>
    </main>
    ${footer(route.lang)}`;
};

export const notFound = () => html`
  <main class="prose">
    ${backLink("en")}
    <h1>404</h1>
    <p>This page does not exist (anymore).</p>
    <p lang="de">Diese Seite existiert nicht (mehr). <a href="/de/" class="accent-link">Zur Startseite</a></p>
  </main>
  ${footer("en")}`;
