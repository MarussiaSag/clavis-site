"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { fullWidthSectionX } from "@/lib/home-layout";
import type { HomeProcessContent, HomeProcessStep } from "@/lib/home-process";

type HomeProcessSectionProps = {
  content: HomeProcessContent;
};

/** Горизонтальная линия-ключ: узнаваемый вал логотипа Clavis. */
function ProcessKeyNav({
  steps,
  activeIndex,
  onSelect,
  labelledByPrefix,
}: {
  steps: HomeProcessStep[];
  activeIndex: number;
  onSelect: (index: number) => void;
  labelledByPrefix: string;
}) {
  const last = Math.max(steps.length - 1, 1);

  return (
    <div className="relative w-full py-3" role="tablist" aria-label="Этапы процесса">
      <div className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 bg-[#e7d8d1]/45" aria-hidden />
      <div
        className="absolute top-1/2 left-0 h-px -translate-y-1/2 bg-[#e7d8d1] transition-[width] duration-500 ease-out"
        style={{ width: `${(activeIndex / last) * 100}%` }}
        aria-hidden
      />

      <div className="relative flex items-center justify-between">
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          const isPassed = index <= activeIndex;

          return (
            <button
              key={step.id ?? `${step.title}-${index}`}
              id={`${labelledByPrefix}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${labelledByPrefix}-panel`}
              aria-label={`${String(index + 1).padStart(2, "0")}. ${step.title}`}
              onClick={() => onSelect(index)}
              className="group relative z-10 flex h-8 w-8 items-center justify-center"
            >
              <span
                className={[
                  "absolute rounded-full border transition-all duration-300",
                  isActive
                    ? "h-7 w-7 border-[#e7d8d1]"
                    : "h-5 w-5 border-[#e7d8d1]/35 group-hover:border-[#e7d8d1]/65",
                ].join(" ")}
                aria-hidden
              />
              <span
                className={[
                  "rounded-full transition-all duration-300",
                  isActive
                    ? "h-2.5 w-2.5 bg-[#e7d8d1]"
                    : isPassed
                      ? "h-1.5 w-1.5 bg-[#e7d8d1]/80"
                      : "h-1.5 w-1.5 bg-[#e7d8d1]/35 group-hover:bg-[#e7d8d1]/60",
                ].join(" ")}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Мобильная карусель: этапы прямо на фото, свайп. */
function ProcessMobileCarousel({ steps }: { steps: HomeProcessStep[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActiveIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track || steps.length < 1) return;
    const width = track.clientWidth;
    if (width <= 0) return;
    const next = Math.min(steps.length - 1, Math.max(0, Math.round(track.scrollLeft / width)));
    setActiveIndex(next);
  }, [steps.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => syncActiveIndex();
    track.addEventListener("scroll", onScroll, { passive: true });
    syncActiveIndex();
    return () => track.removeEventListener("scroll", onScroll);
  }, [syncActiveIndex]);

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <div className="lg:hidden">
      <div
        ref={trackRef}
        role="region"
        aria-label="Этапы процесса — листайте в сторону"
        className="-mx-6 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mx-10"
      >
        {steps.map((step, index) => (
          <article
            key={step.id ?? `${step.title}-${index}`}
            className="relative h-[72vw] min-h-[380px] w-full shrink-0 snap-center snap-always overflow-hidden sm:h-[62vw] sm:min-h-[420px]"
          >
            <Image
              src={step.image}
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority={index === 0}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#151210]/88 via-[#151210]/35 to-[#151210]/10"
              aria-hidden
            />

            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 px-6 pb-7 pt-16 md:px-10">
              <p className="font-serif text-[2.4rem] font-medium leading-none tracking-[-0.03em] text-white/90">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-serif text-[1.55rem] font-semibold leading-tight tracking-[-0.02em] text-white">
                {step.title}
              </h3>
              <p className="max-w-md text-[14px] leading-[1.65] text-white/78">{step.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 px-0">
        <ProcessKeyNav
          steps={steps}
          activeIndex={activeIndex}
          onSelect={scrollToIndex}
          labelledByPrefix="process-mobile"
        />
      </div>
    </div>
  );
}

function ProcessDesktop({
  steps,
  intro,
}: {
  steps: HomeProcessStep[];
  intro: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const panelId = useId();
  const safeIndex = Math.min(activeIndex, Math.max(steps.length - 1, 0));
  const activeStep = steps[safeIndex];

  if (!activeStep) return null;

  return (
    <div className="hidden lg:block">
      <p className="mb-10 max-w-2xl text-base leading-[1.72] text-[#e7d8d1]/70 lg:mb-12">{intro}</p>

      <div className="grid items-stretch gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] xl:gap-16">
        <div className="flex min-w-0 flex-col">
          <ProcessKeyNav
            steps={steps}
            activeIndex={safeIndex}
            onSelect={setActiveIndex}
            labelledByPrefix={panelId}
          />

          <ul className="mt-10 flex flex-col gap-1">
            {steps.map((step, index) => {
              const isActive = index === safeIndex;
              return (
                <li key={step.id ?? `${step.title}-${index}`}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`${panelId}-panel`}
                    onClick={() => setActiveIndex(index)}
                    className={[
                      "group flex w-full items-baseline gap-6 py-3.5 text-left transition-colors duration-300",
                      isActive ? "text-[#f1ece7]" : "text-[#e7d8d1]/40 hover:text-[#e7d8d1]/70",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "font-serif text-[2.35rem] font-medium leading-none tracking-[-0.03em] tabular-nums transition-colors duration-300",
                        isActive ? "text-[#f1ece7]" : "text-[#e7d8d1]/30",
                      ].join(" ")}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-[1.55rem] font-semibold leading-tight tracking-[-0.02em]">
                      {step.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div
            id={`${panelId}-panel`}
            role="tabpanel"
            aria-labelledby={`${panelId}-tab-${safeIndex}`}
            className="mt-8 border-t border-[#e7d8d1]/20 pt-8"
          >
            <p
              key={activeStep.title + activeStep.description}
              className="max-w-md animate-[fadeIn_400ms_ease-out] text-base leading-[1.72] text-[#e7d8d1]/75"
            >
              {activeStep.description}
            </p>
          </div>
        </div>

        <div className="relative min-h-[560px] overflow-hidden bg-[#2a0a08]">
          {steps.map((step, index) => (
            <div
              key={step.id ?? `${step.title}-${index}`}
              className={[
                "absolute inset-0 transition-opacity duration-700 ease-out",
                index === safeIndex ? "opacity-100" : "opacity-0",
              ].join(" ")}
              aria-hidden={index !== safeIndex}
            >
              <Image
                src={step.image}
                alt=""
                fill
                sizes="55vw"
                className="object-cover object-center"
                priority={index === 0}
              />
              <div className="pointer-events-none absolute inset-0 bg-[#3d0d0a]/15" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HomeProcessSection({ content }: HomeProcessSectionProps) {
  const steps = content.steps;
  if (steps.length === 0) return null;

  return (
    <section
      className="border-b border-[#5c2a2e] bg-[#3d0d0a]"
      aria-labelledby="home-process-heading"
    >
      <div className={`${fullWidthSectionX} py-12 md:py-16 lg:py-20`}>
        <RevealOnScroll once>
          <div className="mb-6 max-w-2xl md:mb-8 lg:mb-10">
            <h2 id="home-process-heading" className="ui-title text-[#f1ece7]">
              Процесс работы
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#e7d8d1]/70 lg:hidden">
              {content.intro}
            </p>
          </div>

          <ProcessMobileCarousel steps={steps} />
          <ProcessDesktop steps={steps} intro={content.intro} />
        </RevealOnScroll>
      </div>
    </section>
  );
}
