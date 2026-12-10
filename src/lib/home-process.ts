import { getPrismaClient } from "@/lib/prisma";

export type HomeProcessStep = {
  id?: number;
  title: string;
  description: string;
  image: string;
};

export type HomeProcessContent = {
  intro: string;
  steps: HomeProcessStep[];
};

export const HOME_PROCESS_STEP_COUNT = 5;

export const HOME_PROCESS_DEFAULTS: HomeProcessContent = {
  intro:
    "Диалог между вашим видением и реальностью — на каждом этапе фокус на том, как вы живёте в пространстве.",
  steps: [
    {
      title: "Знакомство",
      description:
        "Встречаемся, слушаем и задаём важные вопросы — понимаем, как вы живёте и чего требует пространство.",
      image: "/media/about-ribbon-1.jpg",
    },
    {
      title: "Концепция",
      description:
        "Планировка, настроение и визуальный язык — согласуем направление до детальной разработки.",
      image: "/media/services-gallery-1.jpg",
    },
    {
      title: "Разработка дизайна",
      description:
        "3D-визуализации, чертежи и спецификации: материалы, мебель и свет.",
      image: "/media/showcase-hero.jpg",
    },
    {
      title: "Закупки",
      description:
        "Комплектация под ключ: заказы, сроки и качество без лишней нагрузки на вас.",
      image: "/media/services-gallery-2.jpg",
    },
    {
      title: "Монтаж",
      description:
        "Сопровождение на объекте и контроль соответствия проекту до финального результата.",
      image: "/media/home-cta.jpg",
    },
  ],
};

function isMissingDbTableError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2021"
  );
}

async function dedupeHomeProcessSteps() {
  const prisma = getPrismaClient();
  const rows = await prisma.homeProcessStep.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  if (rows.length <= HOME_PROCESS_STEP_COUNT) return;

  const keepIds = new Set<number>();
  const seenOrders = new Set<number>();
  for (const row of rows) {
    if (seenOrders.has(row.sortOrder)) continue;
    seenOrders.add(row.sortOrder);
    keepIds.add(row.id);
  }

  await prisma.homeProcessStep.deleteMany({
    where: { id: { notIn: [...keepIds] } },
  });
}

export async function ensureHomeProcess() {
  const prisma = getPrismaClient();
  const d = HOME_PROCESS_DEFAULTS;

  await prisma.homeProcessSettings.upsert({
    where: { id: 1 },
    create: { id: 1, intro: d.intro },
    update: {},
  });

  const count = await prisma.homeProcessStep.count();
  if (count === 0) {
    try {
      await prisma.homeProcessStep.createMany({
        data: d.steps.map((step, index) => ({
          sortOrder: index,
          title: step.title,
          description: step.description,
          image: step.image,
        })),
      });
    } catch (error) {
      // Parallel prerender can race on empty seed.
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: string }).code === "P2002"
      ) {
        return;
      }
      throw error;
    }
  }

  await dedupeHomeProcessSteps();
}

export async function getHomeProcess(): Promise<HomeProcessContent> {
  try {
    await ensureHomeProcess();
    const prisma = getPrismaClient();
    const [settings, steps] = await Promise.all([
      prisma.homeProcessSettings.findUniqueOrThrow({ where: { id: 1 } }),
      prisma.homeProcessStep.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    ]);

    if (steps.length === 0) {
      return { ...HOME_PROCESS_DEFAULTS };
    }

    return {
      intro: settings.intro,
      steps: steps.slice(0, HOME_PROCESS_STEP_COUNT).map((step) => ({
        id: step.id,
        title: step.title,
        description: step.description,
        image: step.image,
      })),
    };
  } catch (error) {
    if (isMissingDbTableError(error)) {
      return { ...HOME_PROCESS_DEFAULTS };
    }
    throw error;
  }
}
