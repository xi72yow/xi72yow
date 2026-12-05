import { initVideoConsent } from "../../../core/client/video-consent.js";
import { playBirthdayTyping } from "./effects/hero-typing.js";
import { revealLanguagesOnScroll } from "./effects/language-reveal.js";
import { currentSeason } from "./season.js";

initVideoConsent();
revealLanguagesOnScroll(document.getElementById("about"));
if (currentSeason() === "birthday") playBirthdayTyping(document.getElementById("hero-greeting"));
