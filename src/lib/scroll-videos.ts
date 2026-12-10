export function initScrollVideos() {
  const videos = document.querySelectorAll<HTMLVideoElement>(
    "video[muted]:not([controls])",
  );
  const visibleVideos = new WeakSet<HTMLVideoElement>();
  let autoplayConfirmed = false;

  const confirmAutoplay = () => {
    if (autoplayConfirmed) return;
    autoplayConfirmed = true;
    videos.forEach((video) => {
      video.preload = "auto";
      video.removeAttribute("poster");
    });
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      const shouldPlay = entry.isIntersecting && entry.intersectionRatio >= 0.2;

      if (!shouldPlay) {
        visibleVideos.delete(video);
        video.pause();
        continue;
      }

      visibleVideos.add(video);
      video.loop = true;
      if (video.ended) video.currentTime = 0;

      video.play().then(() => {
        // A fast scroll can hide the video while its play request is pending.
        if (!visibleVideos.has(video)) {
          video.pause();
          return;
        }
        confirmAutoplay();
      }).catch(() => {
        // Keep posters if autoplay is blocked or scrolling interrupts play().
      });
    }
  }, { threshold: 0.2 });

  videos.forEach((video) => {
    video.loop = true;

    // Native looping normally handles this. Recover if a browser misses the loop.
    video.addEventListener("ended", () => {
      if (!visibleVideos.has(video)) return;
      video.currentTime = 0;
      video.play().catch(() => {
        // Keep the poster if the browser blocks the restart.
      });
    });

    observer.observe(video);
  });
}
