export function initScrollVideos() {
  const videos = document.querySelectorAll<HTMLVideoElement>(
    "video[muted]:not([controls])",
  );
  let autoplayConfirmed = false;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      if (!entry.isIntersecting || entry.intersectionRatio < 0.2) {
        video.pause();
        continue;
      }

      video.play().then(() => {
        if (autoplayConfirmed) return;
        autoplayConfirmed = true;
        videos.forEach((video) => {
          video.preload = "auto";
          video.removeAttribute("poster");
        });
      }).catch(() => {
        // Keep posters if autoplay is blocked or scrolling interrupts play().
      });
    }
  }, { threshold: 0.2 });

  videos.forEach((video) => observer.observe(video));
}
