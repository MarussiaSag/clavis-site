import { fullWidthSectionX } from "@/lib/home-layout";
import { HOME_PRESS_OUTLETS } from "@/lib/home-trust";

const PRESS_LOGOS: Record<string, { src: string; width: number; height: number; className: string }> = {
  "marie-claire-maison": {
    src: "/logos/press/mcmaison-logo.png",
    width: 700,
    height: 160,
    className: "h-10 w-auto md:h-12 lg:h-[3.25rem]",
  },
  "buro-314": {
    src: "/logos/press/buro314-white.png",
    width: 1193,
    height: 299,
    className: "h-8 w-auto md:h-10 lg:h-11",
  },
};

function PressLogo({ id, name }: { id: string; name: string }) {
  const logo = PRESS_LOGOS[id];
  if (!logo) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo.src}
      alt={name}
      width={logo.width}
      height={logo.height}
      className={logo.className}
    />
  );
}

export function HomeTrustPressSection() {
  return (
    <section
      className="border-b border-[#5c2a2e] bg-[#3d0d0a]"
      aria-labelledby="home-press-heading"
    >
      <div
        className={`${fullWidthSectionX} flex flex-col gap-6 py-8 md:flex-row md:items-center md:gap-10 md:py-10 lg:gap-14`}
      >
        <h2
          id="home-press-heading"
          className="ui-label shrink-0 text-[12px] uppercase text-white md:text-[13px]"
        >
          О нас пишут
        </h2>

        <ul className="grid min-w-0 flex-1 list-none grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-0">
          {HOME_PRESS_OUTLETS.map((outlet, index) => (
            <li
              key={outlet.id}
              className={`flex items-center justify-center sm:px-8 lg:px-12 ${
                index > 0 ? "border-t border-white/25 pt-6 sm:border-l sm:border-t-0 sm:pt-0" : ""
              }`}
            >
              <a
                href={outlet.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[4.5rem] w-full items-center justify-center py-2 transition-opacity duration-300 hover:opacity-75 md:min-h-[5rem]"
                aria-label={outlet.name}
              >
                <PressLogo id={outlet.id} name={outlet.name} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
