import Link from "next/link";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { fullWidthSectionX } from "@/lib/home-layout";
import { HOME_SERVICES } from "@/lib/home-services";

export function HomeServicesSection() {
  return (
    <section
      className="border-b border-[#a38d83]/45 bg-[#f5f1eb]"
      aria-labelledby="home-services-heading"
    >
      <div className={`${fullWidthSectionX} py-10 md:py-14 lg:py-16`}>
        <RevealOnScroll once>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#8a8178] md:text-[11px]">
              Услуги
            </p>
            <h2
              id="home-services-heading"
              className="mt-3 font-serif text-[1.85rem] font-semibold leading-[1.12] tracking-[-0.03em] text-[#151210] md:mt-4 md:text-[2.25rem] lg:text-[2.5rem]"
            >
              Форматы сотрудничества
            </h2>
          </div>

          <ul className="mt-8 grid md:mt-10 md:grid-cols-3">
            {HOME_SERVICES.map((service, index) => {
              const isFirst = index === 0;
              const isLast = index === HOME_SERVICES.length - 1;
              return (
                <li
                  key={service.title}
                  className={!isLast ? "border-b border-[#d4cdc4] md:border-b-0 md:border-r" : ""}
                >
                  <Link
                    href={service.href}
                    className={`group flex h-full min-h-[140px] flex-col py-6 transition-colors duration-300 md:min-h-[180px] md:py-1 ${
                      isFirst
                        ? "md:pr-6 lg:pr-8"
                        : isLast
                          ? "md:pl-6 lg:pl-8"
                          : "md:px-6 lg:px-8"
                    }`}
                  >
                    <h3 className="font-serif text-[1.25rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[#151210] transition-colors duration-300 group-hover:text-[#4d131a] md:text-[1.4rem] lg:text-[1.55rem]">
                      {service.title}
                    </h3>
                    <p className="mt-3 max-w-[32ch] text-[14px] leading-[1.6] text-[#5c564f] md:mt-4 md:text-[15px] md:leading-[1.65]">
                      {service.description}
                    </p>
                    <span
                      aria-hidden
                      className="mt-auto self-end pt-5 text-[1.1rem] leading-none text-[#151210] transition-transform duration-300 group-hover:translate-x-1 md:pt-6"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </RevealOnScroll>
      </div>
    </section>
  );
}
