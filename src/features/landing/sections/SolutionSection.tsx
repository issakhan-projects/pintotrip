"use client";

import Image from "next/image";
import { ImagePlus, MapPinned, Sparkles } from "lucide-react";
import { useI18n } from "@/i18n";
import { SOLUTION_STEP_IMAGES, SOLUTION_STEP_KEYS } from "../constants";

const STEP_ICONS = [ImagePlus, Sparkles, MapPinned] as const;

export function SolutionSection() {
  const { t } = useI18n();

  return (
    <section
      id="solution"
      className="scroll-mt-16 border-t border-border bg-landing-surface py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t("landing.solution.title")}
          </h2>
          <p className="mt-3 text-base text-text-secondary sm:text-lg">
            {t("landing.solution.sub")}
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-5">
          {SOLUTION_STEP_KEYS.map((key, i) => {
            const Icon = STEP_ICONS[i]!;
            return (
              <li
                key={key}
                className="relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
              >
                <div className="p-6 pb-3 sm:p-7 sm:pb-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-landing-accent text-white">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-text">
                    {t(`landing.solution.steps.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {t(`landing.solution.steps.${key}.body`)}
                  </p>
                </div>
                <div className="relative mt-auto h-44 w-full sm:h-48">
                  <Image
                    src={SOLUTION_STEP_IMAGES[key]}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mx-auto mt-8 max-w-xl text-center text-sm text-text-secondary">
          {t("landing.solution.note")}
        </p>
      </div>
    </section>
  );
}
