const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// small shares get a proportionally shorter pause so the tail of the bar does not drag
const pauseFor = (share) => (share >= 2 ? 1400 : Math.max(150, 1400 * (share / 2)));

async function reveal(segments, legendItems) {
  await delay(1000);
  for (let i = 0; i < Math.max(segments.length, legendItems.length); i++) {
    segments[i]?.classList.add("is-revealed");
    legendItems[i]?.classList.add("is-revealed");
    await delay(pauseFor(Number(segments[i]?.dataset.share ?? 0)));
  }
}

export function revealLanguagesOnScroll(section) {
  const segments = [...section.querySelectorAll(".languages__segment")];
  const legendItems = [...section.querySelectorAll(".languages__item")];
  const isDesktop = matchMedia("(min-width: 768px)").matches;
  const target = isDesktop ? section : section.querySelector(".languages__bar");

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      reveal(segments, legendItems);
    },
    { threshold: isDesktop ? 0.2 : 0.3 },
  );
  observer.observe(target);
}
