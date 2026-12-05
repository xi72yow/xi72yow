import { html } from "../../../core/html.mjs";
import { profile } from "../../../data/profile.mjs";
import { backLink, footer } from "../components.mjs";

export const impressum = () => html`
  <main class="prose">
    ${backLink()}
    <h1>Impressum</h1>
    <section>
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>${[profile.name, ...profile.address].map((line, i) => html`${i > 0 && html`<br>`}${line}`)}</p>
    </section>
    <section>
      <h2>Kontakt</h2>
      <p>E-Mail: <a href="mailto:${profile.email}" class="accent-link">${profile.email}</a></p>
    </section>
    <section>
      <h2>Haftungsausschluss</h2>
      <p><strong>Haftung für Inhalte:</strong> Die Inhalte dieser Seite wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden.</p>
      <p><strong>Haftung für Links:</strong> Diese Seite enthält Links zu externen Webseiten Dritter, auf deren Inhalte kein Einfluss besteht. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter verantwortlich.</p>
    </section>
  </main>
  ${footer()}`;

export const notFound = () => html`
  <main class="prose prose--centered">
    ${backLink()}
    <h1 class="glitch" data-text="404">404</h1>
    <p>Nothing lurking here. The page either moved or never existed.</p>
  </main>
  ${footer()}`;
