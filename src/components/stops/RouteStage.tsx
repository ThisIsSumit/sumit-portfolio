import { useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { route, routeProjects } from '../../content';
import { EASE_OUT } from '../../lib/motion';
import { useDesignZoom } from '../../lib/useDesignZoom';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useSceneMode } from '../../scene/sceneStore';
import { PARK_P, goToStop, nearestStop, scrollToS, useRouteStore } from '../../scroll/routeStore';
import { ProjectStops } from './ProjectStops';
import { RouteTracker } from './RouteTracker';
import { StopBackdrop } from './StopBackdrop';
import { StopCard, StopNav } from './StopSection';

const LARGE = '(min-width: 64rem)';
/** The card's top offset and the room it keeps below itself, in design px. */
const CARD_TOP = 49;
const CARD_BOTTOM_GAP = 24;

/**
 * Scales the stage card down (from its top-right corner) when it is taller than the screen
 * leaves room for, e.g. a card with a 16:9 video and three long bullets on a 900px screen, so
 * its buttons stay on screen. Never scales up.
 */
function useFitCard(active: number, zoom: number) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = wrap.current;
    const project = routeProjects[active];
    if (!box || !project) return;
    const card = box.querySelector<HTMLElement>(
      `article[aria-labelledby="stop-${project.slug}-title"]`,
    );
    if (!card) return;
    const fit = () => {
      // offsetHeight is in the stage's own (unzoomed) px, like the room computed here.
      const room = window.innerHeight / zoom - CARD_TOP - CARD_BOTTOM_GAP;
      const scale = Math.min(1, room / card.offsetHeight);
      box.style.transform = scale < 1 ? `scale(${scale.toFixed(4)})` : '';
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(card);
    window.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [active, zoom]);
  return wrap;
}
const fade = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
};

/**
 * Large screens: the project stops on the pinned #route stage, over the 3D route. The card of
 * the active stop rises in (AnimatePresence keyed by activeStop) as the previous one fades
 * out to the left; the route tracker and the stop buttons appear from the first stop on.
 */
export function RouteStage() {
  const large = useMediaQuery(LARGE);
  const active = useRouteStore((s) => s.activeStop);
  // The card waits until the bus is parked at its stop.
  const cardStop = useRouteStore((s) => s.cardStop);
  // 2D scenery (no 3D): it switches to the next stop halfway through the drive, and its bus
  // then drives in to the sign.
  const sceneStop = useRouteStore((s) =>
    s.activeStop < 0 ? -1 : nearestStop(scrollToS(s.routeProgress)),
  );
  // Zoomed with the scene on smaller screens (like the hero text), so a tall card still fits.
  const zoom = useDesignZoom();
  // No 3D route on this device (WebGL off, ?scene=svg): the stops get the 2D scenery instead.
  const flat = useSceneMode() === 'fallback';
  const cardBox = useFitCard(cardStop, zoom);
  if (!large) return null;
  const card = cardStop >= 0 ? routeProjects[cardStop] : undefined;

  return (
    // reducedMotion="user": no movement for visitors who ask for less (fades only).
    <MotionConfig reducedMotion="user">
      {/* --route-fade (the scroll driver, as the bus leaves the last stop): the stage fades out with
          the 3D route, so its buttons never peek over the next section as it scrolls away. */}
      <section
        aria-labelledby="work-title"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          opacity: 'var(--route-fade, 1)',
          visibility: 'var(--route-visibility, visible)' as 'visible',
        }}
      >
        <AnimatePresence>
          {flat && sceneStop >= 0 && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.5 } }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 -z-10 bg-sky"
            >
              <StopBackdrop
                stop={routeProjects[sceneStop].stop}
                title={routeProjects[sceneStop].title}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="relative mx-auto h-full max-w-[1440px]"
          style={zoom === 1 ? undefined : { zoom }}
        >
          <h2 id="work-title" className="sr-only">
            {route.srTitle}
          </h2>

          <AnimatePresence>
            {active >= 0 && (
              <motion.div
                key="tracker"
                {...fade}
                className="pointer-events-auto absolute top-16 left-[var(--gutter)]"
              >
                <RouteTracker current={active} onSelect={goToStop} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Zero-size anchor at the card's top-right corner: useFitCard scales from here. */}
          <div ref={cardBox} className="absolute top-[49px] right-[var(--gutter)] origin-top-right">
            <AnimatePresence initial={false}>
              {card && (
                <StopCard
                  key={cardStop}
                  project={card}
                  stage
                  className="pointer-events-auto absolute top-0 right-0"
                />
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {active >= 0 && (
              <motion.div
                key="nav"
                {...fade}
                className="pointer-events-auto absolute bottom-[37px] left-[var(--gutter)]"
              >
                <StopNav index={active} onSelect={goToStop} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}

/**
 * The rest of #route. Large screens: invisible anchors at each stop's parked point, so
 * #work and #stop-… links (and deep links) land with the bus parked at that stop.
 * Below lg: the stacked project list.
 */
export function RouteStops() {
  const large = useMediaQuery(LARGE);

  // A deep link opened before these anchors existed: go there now.
  useEffect(() => {
    if (!large) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id === 'work' || id.startsWith('stop-')) document.getElementById(id)?.scrollIntoView();
  }, [large]);

  if (!large) return <ProjectStops />;
  const at = (i: number) => ({ top: `calc((100% - 100svh) * ${PARK_P[i].toFixed(4)})` });
  return (
    <>
      <span id="work" aria-hidden="true" className="absolute left-0" style={at(0)} />
      {routeProjects.map((p, i) => (
        <span
          key={p.slug}
          id={`stop-${p.slug}`}
          aria-hidden="true"
          className="absolute left-0"
          style={at(i)}
        />
      ))}
    </>
  );
}
