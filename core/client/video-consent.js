// two-click consent: the external video is only requested after an explicit click
export function initVideoConsent(root = document) {
  for (const container of root.querySelectorAll("[data-video-src]")) {
    container.addEventListener(
      "click",
      () => {
        const video = Object.assign(document.createElement("video"), {
          src: container.dataset.videoSrc,
          muted: true,
          loop: true,
          playsInline: true,
          autoplay: true,
        });
        container.replaceChildren(video);
        container.removeAttribute("data-video-src");
        video.play().catch(() => {});
      },
      { once: true },
    );
  }
}
