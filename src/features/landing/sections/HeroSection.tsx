"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Info,
  MapPinned,
  Play,
} from "lucide-react";
import { useI18n } from "@/i18n";
import { HERO_FEATURE_KEYS, LANDING_IMAGES } from "../constants";

const FEATURE_ICONS = [Camera, MapPinned, Info] as const;

/**
 * Hero — copy left, illustration of traveler seeing an unknown place right.
 */
export function HeroSection() {
  const { t } = useI18n();
  const demoCity = t("landing.demo.city");
  const demoCountry = t("landing.demo.country");

  return (
    <section className="bg-landing-surface">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-landing-accent">
            {t("landing.hero.eyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-text sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            {t("landing.hero.title")}
          </h1>
          <p className="mt-3 max-w-md text-base text-text-secondary sm:text-lg">
            {t("landing.hero.sub")}
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link href="/login" className="btn-landing h-11 gap-2 px-5">
              {t("landing.nav.startForFree")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href="#solution" className="btn-landing-secondary h-11 gap-2 px-5">
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
              {t("landing.hero.seeHow")}
            </a>
          </div>

          <ul className="mt-8 space-y-3">
            {HERO_FEATURE_KEYS.map((key, i) => {
              const Icon = FEATURE_ICONS[i]!;
              const label = t(`landing.hero.features.${key}`);
              return (
                <li
                  key={key}
                  className="flex items-center gap-3 text-sm text-text-secondary"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-landing-accent-tint text-landing-accent">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {label}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Traveler sees a beautiful place — doesn’t know where it is */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-[0_8px_30px_rgba(15,23,42,0.08)] sm:aspect-[5/4]">
            <Image
              src={LANDING_IMAGES.heroUnknownPlace}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>

          <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/70 bg-white/95 p-3.5 shadow-xl backdrop-blur sm:bottom-6 sm:left-6 sm:right-auto sm:w-[58%]">
            <div className="flex gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-landing-accent-tint text-landing-accent">
                <MapPinned className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-landing-accent">
                  {t("landing.hero.unknownPlace")}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-text">
                  {t("landing.hero.unknownPlaceHint")}
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">
                  {demoCity}, {demoCountry}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
