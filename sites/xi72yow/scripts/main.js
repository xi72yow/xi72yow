import { printConsoleBanner } from "./effects/console-banner.js";
import { startLogoGlitch } from "./effects/logo-glitch.js";
import { startSeasonalEffects } from "./effects/seasonal.js";
import { startSlime } from "./effects/slime.js";
import { currentSeason } from "./season.js";

printConsoleBanner();

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const slime = startSlime(document.getElementById("slime"));
  startSeasonalEffects(document.getElementById("seasonal"), { season: currentSeason(), slime });
  const footerLogo = document.querySelector(".footer__logo");
  if (footerLogo) startLogoGlitch(footerLogo);
}
