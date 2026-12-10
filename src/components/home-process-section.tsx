"use client";

import Image from "next/image";
import { useId, useState } from "react";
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

export function HomeProcessSection({ content }: HomeProcessSectionProps) {
  const steps = content.steps;
  const [activeIndex, setActiveIndex] = useState(0);
  const panelId = useId();
  const safeIndex = Math.min(activeIndex, Math.max(steps.length - 1, 0));
  const activeStep = steps[safeIndex];

  if (!activeStep) return null;

  return (
    <section
      className="border-b border-[#5c2a2e] bg-[#3d0d0a]"
      aria-labelledby="home-process-heading"
    >
      <div className={`${fullWidthSectionX} py-12 md:py-16 lg:py-20`}>
        <RevealOnScroll once>
          <div className="mb-8 max-w-2xl md:mb-10 lg:mb-12">
            <h2 id="home-process-heading" className="ui-title text-[#f1ece7]">
              Процесс работы
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#e7d8d1]/70 md:text-base md:leading-[1.72]">
              {content.intro}
            </p>
          </div>

          <div className="grid items-stretch gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 xl:gap-16">
            <div className="flex min-w-0 flex-col">
              <ProcessKeyNav
                steps={steps}
                activeIndex={safeIndex}
                onSelect={setActiveIndex}
                labelledByPrefix={panelId}
              />

              <ul className="mt-8 flex flex-col gap-1 md:mt-10">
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
                          "group flex w-full items-baseline gap-5 py-3 text-left transition-colors duration-300 md:gap-6 md:py-3.5",
                          isActive ? "text-[#f1ece7]" : "text-[#e7d8d1]/40 hover:text-[#e7d8d1]/70",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "font-serif text-[2rem] font-medium leading-none tracking-[-0.03em] tabular-nums transition-colors duration-300 md:text-[2.35rem]",
                            isActive ? "text-[#f1ece7]" : "text-[#e7d8d1]/30",
                          ].join(" ")}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-serif text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] md:text-[1.55rem]">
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
                className="mt-6 border-t border-[#e7d8d1]/20 pt-6 md:mt-8 md:pt-8"
              >
                <p
                  key={activeStep.title + activeStep.description}
                  className="max-w-md animate-[fadeIn_400ms_ease-out] text-[15px] leading-[1.7] text-[#e7d8d1]/75 md:text-base md:leading-[1.72]"
                >
                  {activeStep.description}
                </p>
              </div>
            </div>

            <div className="relative min-h-[320px] overflow-hidden bg-[#2a0a08] sm:min-h-[420px] lg:min-h-[560px]">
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
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover object-center"
                    priority={index === 0}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[#3d0d0a]/15" />
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
