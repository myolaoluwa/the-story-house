"use client";
import { useEffect, useRef } from "react";

export default function HeroFilm() {
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = film.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean };
      }
    ).connection;
    let visible = false;
    function sync() {
      if (
        !visible ||
        document.hidden ||
        motion.matches ||
        connection?.saveData
      ) {
        video.pause();
        return;
      }
      if (!video.src) video.src = "/bookshelf.mp4";
      void video.play().catch(() => {
        /* The poster stays visible when autoplay is blocked. */
      });
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener("change", sync);
    connection?.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      connection?.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);
  return (
    <div className="heroFilm" aria-hidden="true">
      <video
        ref={film}
        muted
        playsInline
        loop
        disablePictureInPicture
        preload="none"
        poster="/bookshelf.webp"
      />
    </div>
  );
}
