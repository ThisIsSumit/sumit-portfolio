import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { route, type RouteProject } from '../../content';

/**
 * 16:9 demo slot. With a video: muted, looping, plays only while at least half of it is
 * on screen (and the tab is visible), pauses otherwise. Under reduced motion it never
 * autoplays and shows the native controls instead. Without a video: the project image,
 * or the design's dashed placeholder.
 */
export function DemoVideo({ project }: { project: RouteProject }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const src = project.video ? `${import.meta.env.BASE_URL}${project.video}` : null;

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    let inView = false;
    const sync = () => {
      if (inView && !document.hidden) {
        video.play().catch(() => {
          /* Autoplay blocked: the poster stays. */
        });
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [reduced, src]);

  const frame = 'aspect-video w-full overflow-hidden rounded-xl';

  if (src) {
    return (
      <video
        ref={ref}
        className={`${frame} bg-surface-raised object-cover`}
        src={src}
        poster={project.image}
        muted
        loop
        playsInline
        preload="none"
        controls={Boolean(reduced)}
        aria-label={route.videoLabel(project.title)}
      />
    );
  }

  if (project.image) {
    return (
      <img
        className={`${frame} border border-line object-cover object-left-top`}
        src={project.image}
        alt={route.videoPlaceholder(project.title)}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <div
      className={`${frame} flex items-center justify-center border-[1.5px] border-dashed border-line-strong bg-surface-raised/60 text-base text-ink-muted`}
    >
      {/* TODO(content): demo video for this project (RouteProject.video). */}
      {route.videoPlaceholder(project.title)}
    </div>
  );
}
