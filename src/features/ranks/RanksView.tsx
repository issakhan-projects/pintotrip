"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n";
import { cx } from "@/lib/utils";
import { RANK_CATALOG } from "@/features/ranks/catalog";
import type { RankProgress } from "@/features/ranks/evaluate";
import type { RankDefinition } from "@/types/rank";
import { RankDetailSheet, RankHoverCard } from "@/features/ranks/RankDetail";

interface RanksViewProps {
  progress: RankProgress;
}

function splitRankTitle(title: string): [string, string | null] {
  const parts = title.trim().split(/\s+/);
  if (parts.length <= 1) return [title, null];
  if (parts.length === 2) return [parts[0]!, parts[1]!];
  const mid = Math.ceil(parts.length / 2);
  return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
}

function canHoverFinePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function RanksView({ progress }: RanksViewProps) {
  const { t } = useI18n();
  const stepCount = RANK_CATALOG.length;
  const currentIndex = Math.max(
    0,
    RANK_CATALOG.findIndex((rank) => rank.id === progress.current.id)
  );
  const lastIndex = Math.max(stepCount - 1, 1);
  const segmentProgress =
    progress.next != null
      ? Math.min(1, Math.max(0, progress.progressToNext))
      : 0;
  const trackFillPercent =
    progress.next == null && currentIndex >= lastIndex
      ? 100
      : ((currentIndex + segmentProgress) / lastIndex) * 100;
  const trackInsetPercent = 50 / stepCount;

  const [selectedRank, setSelectedRank] = useState<RankDefinition | null>(null);
  const [hoverRank, setHoverRank] = useState<RankDefinition | null>(null);
  const [hoverAnchor, setHoverAnchor] = useState<DOMRect | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current != null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearHoverTimer();
  }, [clearHoverTimer]);

  function openRank(rank: RankDefinition) {
    clearHoverTimer();
    setHoverRank(null);
    setHoverAnchor(null);
    // Defer open so the triggering click cannot hit the sheet backdrop.
    window.setTimeout(() => setSelectedRank(rank), 0);
  }

  function onPortraitEnter(rank: RankDefinition, el: HTMLElement) {
    if (!canHoverFinePointer()) return;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setHoverRank(rank);
      setHoverAnchor(el.getBoundingClientRect());
    }, 140);
  }

  function onPortraitLeave() {
    clearHoverTimer();
    setHoverRank(null);
    setHoverAnchor(null);
  }

  const selectedIndex = selectedRank
    ? RANK_CATALOG.findIndex((r) => r.id === selectedRank.id)
    : -1;

  return (
    <section className="rounded-2xl border border-primary/20 bg-surface-elevated p-4 shadow-sm sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-text-muted">
            {t("ranks.yourRank")}
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-text sm:text-xl">
            {t("ranks.title")}{" "}
            <span className="text-primary">
              {t(`ranks.items.${progress.current.id}.title`)}
            </span>
          </h2>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-text-muted">{t("ranks.travelScore")}</p>
          <p className="text-sm font-semibold tabular-nums text-text">
            {progress.score}
            {progress.next ? (
              <span className="font-normal text-text-secondary">
                {" "}
                / {progress.next.minScore}
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 max-w-[12rem] text-[11px] leading-snug text-text-secondary">
            {progress.next
              ? t("ranks.nextIn", {
                  points: progress.pointsToNext,
                  rank: t(`ranks.items.${progress.next.id}.title`),
                })
              : t("ranks.maxReached")}
          </p>
        </div>
      </header>

      <div className="-mx-1 mt-6 overflow-x-auto px-1">
        <div className="relative mx-auto min-w-[52rem] sm:min-w-0">
          <div
            aria-hidden
            className="pointer-events-none absolute top-3 z-0 h-1.5 -translate-y-1/2 rounded-full bg-primary-tint"
            style={{
              left: `${trackInsetPercent}%`,
              right: `${trackInsetPercent}%`,
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-3 z-0 h-1.5 -translate-y-1/2 rounded-full bg-primary transition-[width] duration-500"
            style={{
              left: `${trackInsetPercent}%`,
              width: `calc((100% - ${trackInsetPercent * 2}%) * ${Math.min(100, Math.max(0, trackFillPercent)) / 100})`,
            }}
          />

          <ol
            className="relative z-10 grid"
            style={{
              gridTemplateColumns: `repeat(${stepCount}, minmax(0, 1fr))`,
            }}
          >
            {RANK_CATALOG.map((rank, index) => {
              const reached = index <= currentIndex;
              const isCurrent = index === currentIndex;
              const title = t(`ranks.items.${rank.id}.title`);
              const [line1, line2] = splitRankTitle(title);

              return (
                <li
                  key={rank.id}
                  className="flex min-w-0 flex-col items-center text-center"
                >
                  <span
                    className={cx(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[3px] shadow-sm transition-colors",
                      reached
                        ? "border-primary bg-primary text-white"
                        : "border-primary/35 bg-surface-elevated"
                    )}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {reached ? (
                      <Check className="h-3 w-3" strokeWidth={3} />
                    ) : null}
                  </span>

                  <button
                    type="button"
                    aria-label={t("ranks.viewRankAria", { rank: title })}
                    onClick={() => openRank(rank)}
                    onMouseEnter={(event) =>
                      onPortraitEnter(rank, event.currentTarget)
                    }
                    onMouseLeave={onPortraitLeave}
                    onFocus={(event) =>
                      onPortraitEnter(rank, event.currentTarget)
                    }
                    onBlur={onPortraitLeave}
                    className={cx(
                      "mt-3 h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-surface-elevated transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      reached ? "ring-primary/40" : "ring-border opacity-70"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rank.imageSrc}
                      alt=""
                      className={cx(
                        "h-full w-full object-cover",
                        !reached && "grayscale"
                      )}
                    />
                  </button>

                  <p
                    className={cx(
                      "mt-2 flex h-8 w-full items-start justify-center px-0.5 text-[10px] font-semibold leading-tight sm:text-[11px]",
                      isCurrent
                        ? "text-primary"
                        : reached
                          ? "text-text"
                          : "text-text-muted"
                    )}
                  >
                    <span>
                      {line1}
                      {line2 ? (
                        <>
                          <br />
                          {line2}
                        </>
                      ) : null}
                    </span>
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-text-secondary">
        {t(`ranks.items.${progress.current.id}.description`)}
      </p>

      {hoverRank ? (
        <RankHoverCard
          rank={hoverRank}
          unlocked={
            RANK_CATALOG.findIndex((r) => r.id === hoverRank.id) <= currentIndex
          }
          anchor={hoverAnchor}
          open={Boolean(hoverRank) && !selectedRank}
        />
      ) : null}

      <RankDetailSheet
        rank={selectedRank}
        unlocked={selectedIndex >= 0 && selectedIndex <= currentIndex}
        isCurrent={selectedRank?.id === progress.current.id}
        open={Boolean(selectedRank)}
        onClose={() => setSelectedRank(null)}
      />
    </section>
  );
}
