"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { homeCardGridGap, homeCardWidthClass, homeCenteredCardWidthClass } from "@/lib/home-layout";

type ArchiveProject = {
  id: number;
  slug: string;
  title: string;
  category: string;
  location: string;
  year: number;
  coverImage: string;
  areaLabel?: string | null;
};

type ArchiveSwiperProps = {
  projects: ArchiveProject[];
  centered?: boolean;
};

const CARD_SELECTOR = "[data-archive-card]";

function getCards(track: HTMLElement) {
  return Array.from(track.querySelectorAll<HTMLElement>(CARD_SELECTOR));
}

function formatCardMeta(project: ArchiveProject) {
  const area = project.areaLabel?.trim();
  if (area) return `${area}  ·  Реализован`;
  return `${project.location}  ·  ${project.year}`;
}

export function ArchiveSwiper({ projects, centered = false }: ArchiveSwiperProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragActiveRef = useRef(false);
  const dragOriginRef = useRef({ x: 0, scrollLeft: 0 });
  const dragMovedRef = useRef(false);
  const blockNavigateRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sidePad, setSidePad] = useState(0);

  const getScrollStep = useCallback(() => {
    const track = trackRef.current;
    const cards = track ? getCards(track) : [];
    const first = cards[0];
    if (!track || !first) return Math.max(320, (track?.clientWidth ?? 0) * 0.72 || 280);
    const gapStr = window.getComputedStyle(track).gap || window.getComputedStyle(track).columnGap;
    const gap = Number.parseFloat(gapStr) || 16;
    return first.getBoundingClientRect().width + gap;
  }, []);

  const syncActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || projects.length < 1) return;

    if (centered) {
      const cards = getCards(track);
      if (cards.length === 0) return;
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let closestDist = Infinity;
      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closest = index;
        }
      });
      setActiveIndex(closest);
      return;
    }

    const step = getScrollStep();
    if (step <= 0) return;
    const next = Math.min(projects.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
    setActiveIndex(next);
  }, [centered, getScrollStep, projects.length]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;

      if (centered) {
        const card = getCards(track)[index];
        card?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        setActiveIndex(index);
        return;
      }

      const step = getScrollStep();
      const max = track.scrollWidth - track.clientWidth;
      const target = Math.min(index * step, max);
      track.scrollTo({ left: target, behavior: "smooth" });
      setActiveIndex(index);
    },
    [centered, getScrollStep],
  );

  useEffect(() => {
    if (!centered) return;
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const cards = getCards(track);
      if (cards.length === 0) return;
      const gapStr = window.getComputedStyle(track).gap || window.getComputedStyle(track).columnGap;
      const gap = Number.parseFloat(gapStr) || 16;
      const cardsWidth = cards.reduce(
        (sum, card, index) => sum + card.offsetWidth + (index < cards.length - 1 ? gap : 0),
        0,
      );
      const firstWidth = cards[0].offsetWidth;
      if (cardsWidth <= track.clientWidth) {
        setSidePad(Math.max(0, (track.clientWidth - cardsWidth) / 2));
      } else {
        setSidePad(Math.max(0, (track.clientWidth - firstWidth) / 2));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [centered, projects.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => syncActiveIndex();
    track.addEventListener("scroll", onScroll, { passive: true });
    syncActiveIndex();
    return () => track.removeEventListener("scroll", onScroll);
  }, [syncActiveIndex]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragActiveRef.current = true;
    dragMovedRef.current = false;
    dragOriginRef.current = { x: event.clientX, scrollLeft: track.scrollLeft };
    track.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = event.clientX - dragOriginRef.current.x;
    if (Math.abs(dx) > 4) dragMovedRef.current = true;
    track.scrollLeft = dragOriginRef.current.scrollLeft - dx;
  };

  const finishPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current) return;
    dragActiveRef.current = false;
    if (dragMovedRef.current) {
      blockNavigateRef.current = true;
      window.setTimeout(() => {
        blockNavigateRef.current = false;
      }, 0);
    }
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  const onLinkClick = (event: React.MouseEvent) => {
    if (blockNavigateRef.current || dragMovedRef.current) {
      event.preventDefault();
    }
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (!event.shiftKey && Math.abs(event.deltaY) < 8) return;
      if (!event.shiftKey) return;
      event.preventDefault();
      track.scrollLeft += event.deltaY;
    };

    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, []);

  if (projects.length === 0) return null;

  const cardWidthClass = centered ? homeCenteredCardWidthClass : homeCardWidthClass;

  return (
    <div className="relative w-full">
      <div
        ref={trackRef}
        role="region"
        aria-label="Подборка проектов — перетаскивание или Shift + колёсико"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishPointer}
        onPointerLeave={finishPointer}
        onPointerCancel={finishPointer}
        className={[
          "flex items-stretch overflow-x-auto overflow-y-visible pb-1 pt-1 [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden md:touch-pan-x md:cursor-grab active:cursor-grabbing",
          homeCardGridGap,
          centered ? "snap-center" : "snap-start",
        ].join(" ")}
      >
        {centered ? <div className="shrink-0" style={{ width: sidePad }} aria-hidden /> : null}

        {projects.map((project, index) => (
          <Link
            key={project.id}
            href={`/portfolio/${project.slug}`}
            data-archive-card
            onClick={onLinkClick}
            draggable={false}
            onMouseEnter={() => setActiveIndex(index)}
            className={`group relative block shrink-0 overflow-hidden ${cardWidthClass}`}
          >
            <article className="relative aspect-[4/5] w-full overflow-hidden bg-[#e8e2dc]">
              <div
                className="premium-photo absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                style={{ backgroundImage: `url(${project.coverImage})` }}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151210]/75 via-[#151210]/20 to-transparent"
                aria-hidden
              />

              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 md:p-6">
                <div className="min-w-0">
                  <h3 className="font-serif text-[1.15rem] font-semibold leading-snug tracking-[-0.02em] text-white md:text-[1.3rem]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-[11px] font-medium tracking-[0.02em] text-white/80 md:text-[12px]">
                    {formatCardMeta(project)}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="mb-0.5 shrink-0 text-[1.15rem] leading-none text-white transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </article>
          </Link>
        ))}

        {centered ? <div className="shrink-0" style={{ width: sidePad }} aria-hidden /> : null}
      </div>

      {projects.length > 1 ? (
        <div className="mx-auto mt-8 w-full max-w-md py-3 md:mt-10" role="tablist" aria-label="Проекты в портфолио">
          <div className="relative">
            <div
              className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 bg-[#3d0d0a]/20"
              aria-hidden
            />
            <div
              className="absolute top-1/2 left-0 h-px -translate-y-1/2 bg-[#3d0d0a] transition-[width] duration-500 ease-out"
              style={{
                width: `${(activeIndex / Math.max(projects.length - 1, 1)) * 100}%`,
              }}
              aria-hidden
            />
            <div className="relative flex items-center justify-between">
              {projects.map((project, index) => {
                const isActive = index === activeIndex;
                const isPassed = index <= activeIndex;
                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Показать проект ${project.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => scrollToIndex(index)}
                    className="group relative z-10 flex h-8 w-8 items-center justify-center"
                  >
                    <span
                      className={[
                        "absolute rounded-full border transition-all duration-300",
                        isActive
                          ? "h-7 w-7 border-[#3d0d0a]"
                          : "h-5 w-5 border-[#3d0d0a]/25 group-hover:border-[#3d0d0a]/50",
                      ].join(" ")}
                      aria-hidden
                    />
                    <span
                      className={[
                        "rounded-full transition-all duration-300",
                        isActive
                          ? "h-2.5 w-2.5 bg-[#3d0d0a]"
                          : isPassed
                            ? "h-1.5 w-1.5 bg-[#3d0d0a]/70"
                            : "h-1.5 w-1.5 bg-[#3d0d0a]/25 group-hover:bg-[#3d0d0a]/45",
                      ].join(" ")}
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
