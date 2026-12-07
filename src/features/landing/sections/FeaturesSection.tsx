"use client";

import Image from "next/image";
import {
  Camera,
  Info,
  MapPinned,
  RefreshCw,
  Route,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { cx } from "@/lib/utils";
import { FEATURE_CARD_IMAGES, FEATURE_CARD_KEYS } from "../constants";

const FEATURE_ICONS: Record<(typeof FEATURE_CARD_KEYS)[number], LucideIcon> = {
  map: MapPinned,
  photo: Camera,
  insights: Info,
  planner: Route,
  sync: RefreshCw,
};

const FEATURE_LAYOUT: Record<(typeof FEATURE_CARD_KEYS)[number], string> = {
  map: "lg:col-span-1 lg:row-span-2 min-h-[28rem]",
  photo: "lg:col-span-1 min-h-[16rem]",
  insights: "lg:col-span-1 min-h-[16rem]",
  planner: "lg:col-span-1 min-h-[16rem]",
  sync: "lg:col-span-1 min-h-[16rem]",
};

export function FeaturesSection() {
  const { t } = useI18n();

  return (
    <section
      id="features"
      className="scroll-mt-16 border-t border-border bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t("landing.features.title")}
          </h2>
          <p className="mt-3 text-base text-text-secondary sm:text-lg">
            {t("landing.features.sub")}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 lg:gap-5">
          {FEATURE_CARD_KEYS.map((key) => {
            const Icon = FEATURE_ICONS[key];
            const imageSrc = FEATURE_CARD_IMAGES[key];
            const tall = key === "map";

            return (
              <article
                key={key}
                className={cx(
                  "relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]",
                  FEATURE_LAYOUT[key]
                )}
              >
                <div className="relative z-10 p-6 pb-3 sm:p-7 sm:pb-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-landing-accent text-white">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-text">
                    {t(`landing.features.cards.${key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
                    {t(`landing.features.cards.${key}.body`)}
                  </p>
                </div>

                <div
                  className={cx(
                    "relative mt-auto w-full",
                    tall ? "min-h-[16rem] flex-1" : "h-40 sm:h-44"
                  )}
                >
                  <Image
                    src={imageSrc}
                    alt=""
                    fill
                    sizes={
                      tall
                        ? "(max-width: 1024px) 100vw, 33vw"
                        : "(max-width: 1024px) 50vw, 33vw"
                    }
                    className="object-cover object-center"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
