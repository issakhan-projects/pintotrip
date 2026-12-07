"use client";

import Image from "next/image";
import { Camera, FolderOpen, HelpCircle } from "lucide-react";
import { useI18n } from "@/i18n";
import { PROBLEM_CARD_IMAGES, PROBLEM_KEYS } from "../constants";

const PROBLEM_ICONS = [Camera, FolderOpen, HelpCircle] as const;

export function ProblemsSection() {
  const { t } = useI18n();

  return (
    <section
      id="problems"
      className="scroll-mt-16 border-t border-border bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t("landing.problems.title")}
          </h2>
          <p className="mt-3 text-base text-text-secondary sm:text-lg">
            {t("landing.problems.sub")}
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-5">
          {PROBLEM_KEYS.map((key, i) => {
            const Icon = PROBLEM_ICONS[i]!;
            return (
              <li
                key={key}
                className="flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
              >
                <div className="p-6 pb-3 sm:p-7 sm:pb-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-landing-accent text-white">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-text">
                    {t(`landing.problems.items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {t(`landing.problems.items.${key}.body`)}
                  </p>
                </div>
                <div className="relative mt-auto h-44 w-full sm:h-48">
                  <Image
                    src={PROBLEM_CARD_IMAGES[key]}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
