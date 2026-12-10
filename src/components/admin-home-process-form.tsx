"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  saveHomeProcessAction,
  type SaveHomeProcessState,
} from "@/app/actions";
import { compressFormDataImages } from "@/lib/compress-image-client";
import type { HomeProcessContent } from "@/lib/home-process";

type AdminHomeProcessFormProps = {
  initial: HomeProcessContent;
};

const initialState: SaveHomeProcessState = null;

export function AdminHomeProcessForm({ initial }: AdminHomeProcessFormProps) {
  const router = useRouter();
  const [intro, setIntro] = useState(initial.intro);
  const [steps, setSteps] = useState(() =>
    initial.steps.map((step, index) => ({
      key: step.id != null ? `db-${step.id}` : `step-${index}`,
      id: step.id,
      title: step.title,
      description: step.description,
      image: step.image,
    })),
  );
  const [state, formAction, isPending] = useActionState(saveHomeProcessAction, initialState);
  const [isCompressing, startCompress] = useTransition();
  const [compressError, setCompressError] = useState<string | null>(null);
  const busy = isPending || isCompressing;

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state?.ok, router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setCompressError(null);
    startCompress(async () => {
      try {
        const compressed = await compressFormDataImages(new FormData(form));
        formAction(compressed);
      } catch {
        setCompressError(
          "Не удалось сжать изображения. Попробуйте ещё раз или уменьшите размер файлов.",
        );
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <input type="hidden" name="count" value={steps.length} />

      <section className="space-y-4 border border-[#a38d83] bg-white/40 p-6">
        <h2 className="font-serif text-2xl text-[#151210]">Вступление</h2>
        <label className="grid gap-2">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6a6a6a]">
            Текст под заголовком
          </span>
          <textarea
            name="intro"
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            required
            rows={3}
            className="border border-[#a38d83] bg-[#e7d8d1] px-4 py-3 text-[15px] leading-relaxed"
          />
        </label>
      </section>

      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl text-[#151210]">Этапы</h2>
          <p className="text-sm text-[#6a6a6a]">
            Пять этапов на главной: название, описание и атмосферное фото справа.
          </p>
        </div>

        {steps.map((step, index) => (
          <div key={step.key} className="grid gap-4 border border-[#a38d83] bg-white/40 p-6 md:grid-cols-[220px_1fr]">
            {step.id != null ? <input type="hidden" name={`id_${index}`} value={step.id} /> : null}
            <input type="hidden" name={`imageUrl_${index}`} value={step.image} />

            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6a6a6a]">
                Этап {String(index + 1).padStart(2, "0")} · фото
              </p>
              {step.image ? (
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#d4cdc4] bg-[#eae6e0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={step.image}
                    src={step.image}
                    alt={step.title}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <label className="grid gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#6a6a6a]">
                  Загрузить новое
                </span>
                <input
                  name={`imageFile_${index}`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="border border-[#a38d83] bg-[#e7d8d1] px-3 py-2 file:mr-3 file:border-0 file:bg-[#751f26] file:px-3 file:py-1.5 file:text-[10px] file:uppercase file:tracking-[0.14em] file:text-[#e7d8d1]"
                />
              </label>
            </div>

            <div className="grid gap-4 content-start">
              <label className="grid gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#6a6a6a]">Название</span>
                <input
                  name={`title_${index}`}
                  value={step.title}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSteps((prev) =>
                      prev.map((row) => (row.key === step.key ? { ...row, title: value } : row)),
                    );
                  }}
                  required
                  className="border border-[#a38d83] bg-[#e7d8d1] px-4 py-3"
                />
              </label>
              <label className="grid gap-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#6a6a6a]">Описание</span>
                <textarea
                  name={`description_${index}`}
                  value={step.description}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSteps((prev) =>
                      prev.map((row) =>
                        row.key === step.key ? { ...row, description: value } : row,
                      ),
                    );
                  }}
                  required
                  rows={4}
                  className="border border-[#a38d83] bg-[#e7d8d1] px-4 py-3 text-[15px] leading-relaxed"
                />
              </label>
            </div>
          </div>
        ))}
      </section>

      {state?.error || compressError ? (
        <p className="text-sm text-[#751f26]">{state?.error ?? compressError}</p>
      ) : null}
      {state?.ok ? <p className="text-sm text-[#3d0d0a]/80">Сохранено.</p> : null}

      <button
        type="submit"
        disabled={busy}
        className="w-fit bg-[#751f26] px-5 py-3 text-sm uppercase tracking-[0.15em] text-[#e7d8d1] hover:bg-[#4d131a] disabled:opacity-50"
      >
        {isCompressing ? "Сжатие…" : isPending ? "Сохранение…" : "Сохранить процесс"}
      </button>
    </form>
  );
}
