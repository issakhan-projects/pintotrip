"use client";

import { ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n";
import type { RankProgress } from "@/features/ranks/evaluate";

interface RankCardProps {
  progress: RankProgress;
  onOpen: () => void;
}

export function RankCard({ progress, onOpen }: RankCardProps) {
  const { t } = useI18n();
  const { current, next, progressToNext, pointsToNext } = progress;
  const title = t(`ranks.items.${current.id}.title`);
  const percent = Math.round(progressToNext * 100);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="mt-4 flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border border-border bg-surface-elevated p-3.5 text-left shadow-sm transition-colors hover:bg-surface"
    >
      <span
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-offset-2 ring-offset-surface-elevated"
        style={{ boxShadow: `0 0 0 2px ${current.accent}33` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.imageSrc}
          alt=""
          className="h-full w-full object-cover"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium uppercase tracking-wide text-text-muted">
          {t("ranks.yourRank")}
        </span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-text">
          {title}
        </span>
        {next ? (
          <>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surface">
              <span
                className="block h-full rounded-full transition-[width] duration-500"
                style={{
                  width: `${percent}%`,
                  backgroundColor: current.accent,
                }}
              />
            </span>
            <span className="mt-1.5 block text-[11px] text-text-secondary">
              {t("ranks.nextIn", {
                points: pointsToNext,
                rank: t(`ranks.items.${next.id}.title`),
              })}
            </span>
          </>
        ) : (
          <span className="mt-1.5 block text-[11px] text-text-secondary">
            {t("ranks.maxReached")}
          </span>
        )}
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-text-muted" />
    </button>
  );
}
