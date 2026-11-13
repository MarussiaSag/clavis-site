import Image from "next/image";
import type { ProjectTeamMemberContent } from "@/lib/project-content";

type ProjectTeamSectionProps = {
  team: ProjectTeamMemberContent[];
  telegramHref?: string | null;
};

const TEAM_FALLBACK: ProjectTeamMemberContent[] = [
  { role: "Дизайнер", name: "Татьяна Кожевникова" },
  { role: "Декоратор", name: "Анна Бабенко" },
  { role: "Комплектация", name: "Алексей Стегний" },
  { role: "Фотограф", name: "Anton Licht" },
];

function TelegramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <path
        d="M20.6 3.9 3.7 10.4c-1.2.5-1.1 1.6-.2 2l4.3 1.3 1.7 5.2c.2.7.4 1 1 1 .5 0 .8-.2 1.1-.5l2.5-2.4 4.6 3.4c.8.5 1.5.2 1.7-.8L21.9 5c.3-1.2-.4-1.7-1.3-1.1Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="m9.2 13.6 8.3-5.2c.4-.2.7 0 .4.3l-6.7 6.4-.3 3"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectTeamSection({ team: teamProp, telegramHref }: ProjectTeamSectionProps) {
  const team = teamProp.length > 0 ? teamProp : TEAM_FALLBACK;

  return (
    <div id="project-team" className="mt-6 md:mt-8 lg:mt-10">
      <h3 className="font-serif text-xl font-semibold tracking-[-0.02em] text-[#151210] md:text-[1.35rem]">
        Команда проекта
      </h3>
      <ul className="mt-4 border-t border-[#d0b5a5]/70">
        {team.map((member) => (
          <li
            key={`${member.role}-${member.name}`}
            className="flex items-baseline justify-between gap-6 border-b border-[#d0b5a5]/70 py-4"
          >
            <p className="text-[12px] text-[#a38d83] md:text-[13px]">{member.role}</p>
            <p className="text-right text-[15px] font-medium text-[#151210] md:text-base">
              {member.name}
            </p>
          </li>
        ))}
      </ul>

      {telegramHref ? (
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative mt-6 flex min-h-[220px] flex-col overflow-hidden rounded-md md:mt-8 md:min-h-[240px] lg:mt-10"
        >
          <Image
            src="/social-cta-bg.png"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
          />

          <div className="relative z-10 flex flex-1 flex-col justify-between px-5 py-6 md:px-6 md:py-7">
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#3a3530]/80 md:text-[10px]">
                Дизайн-студия
              </p>
              <p className="mt-2.5 font-serif text-[1.5rem] leading-none tracking-[-0.02em] text-[#151210] md:text-[1.7rem]">
                Clavis
              </p>
              <p className="mt-3 max-w-[24ch] text-[12px] leading-[1.5] text-[#3a3530]/85 md:text-[13px]">
                Архитектура и интерьер, в которых важна каждая деталь.
              </p>
            </div>

            <div className="mt-6 flex items-end justify-between gap-4">
              <span className="inline-flex w-fit items-center gap-3 border-b border-[#2c2826] pb-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[#2c2826] transition-opacity duration-300 group-hover:opacity-70 md:text-[10px]">
                Написать в Telegram
                <svg aria-hidden viewBox="0 0 48 10" className="h-2.5 w-12 shrink-0" fill="none">
                  <path
                    d="M0 5h44.5M41.5 2l4 3-4 3"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span
                aria-hidden
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#2c2826]/80 text-[#2c2826] transition-transform duration-300 group-hover:scale-105"
              >
                <TelegramGlyph className="h-5 w-5" />
              </span>
            </div>
          </div>
        </a>
      ) : null}
    </div>
  );
}
