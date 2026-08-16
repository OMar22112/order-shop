"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "../LocaleProvider";
import { IconMute, IconPause, IconPlay, IconSound } from "../icons";

/**
 * The workshop video: muted autoplay when it scrolls into view on desktop,
 * click-to-play on mobile. Minimal custom controls, preload="metadata".
 */
export default function VideoPlayer() {
  const { t } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsDesktop(mq.matches && !reduced.matches);
  }, []);

  // Desktop: autoplay muted when in view, pause when out.
  useEffect(() => {
    if (!isDesktop || !wrapRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const v = videoRef.current;
        if (!v) return;
        if (entry.isIntersecting) {
          v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          v.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.45 }
    );
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, [isDesktop]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => undefined);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div ref={wrapRef} className="group relative overflow-hidden">
      <video
        ref={videoRef}
        src="/media/workshop-video.mp4"
        poster="/media/live-edge-sign-workbench.jpg"
        preload="metadata"
        muted={muted}
        loop
        playsInline
        className="block h-full w-full object-cover"
        aria-label={t.story.videoLabel}
      />

      {/* big play affordance when not playing (mobile default state) */}
      {!playing && (
        <button
          onClick={toggle}
          aria-label={t.story.playVideo}
          className="absolute inset-0 flex items-center justify-center bg-burnt-deep/30 transition-colors hover:bg-burnt-deep/20"
        >
          <span className="press flex h-16 w-16 items-center justify-center rounded-full border border-paper/70 bg-burnt-deep/50 text-paper backdrop-blur-sm">
            <IconPlay className="ms-1 h-7 w-7" />
          </span>
        </button>
      )}

      {/* minimal corner controls while playing */}
      {playing && (
        <div className="absolute bottom-3 end-3 flex gap-2">
          <button
            onClick={toggle}
            aria-label={t.story.pauseVideo}
            className="press flex h-9 w-9 items-center justify-center rounded-full bg-burnt-deep/60 text-paper backdrop-blur-sm hover:bg-burnt-deep/80"
          >
            <IconPause className="h-4 w-4" />
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? t.story.unmuteVideo : t.story.muteVideo}
            className="press flex h-9 w-9 items-center justify-center rounded-full bg-burnt-deep/60 text-paper backdrop-blur-sm hover:bg-burnt-deep/80"
          >
            {muted ? <IconMute className="h-4 w-4" /> : <IconSound className="h-4 w-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
