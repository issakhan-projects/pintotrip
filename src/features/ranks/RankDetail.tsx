"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Lock } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/i18n";
import { cx } from "@/lib/utils";
import type { RankDefinition } from "@/types/rank";

interface RankDetailSheetProps {
  rank: RankDefinition | null;
  unlocked: boolean;
  isCurrent: boolean;
  open: boolean;
  onClose: () => void;
}

/** Mobile bottom sheet / desktop centered modal with rank title + description. */
export function RankDetailSheet({
  rank,
  unlocked,
  isCurrent,
  open,
  onClose,
}: RankDetailSheetProps) {
  const { t } = useI18n();

  if (!rank || !open) return null;

  const title = t(`ranks.items.${rank.id}.title`);
  const description = t(`ranks.items.${rank.id}.description`);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      className="md:max-w-sm"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-24 w-24 overflow-hidden rounded-full border border-border shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rank.imageSrc}
            alt=""
            className={cx(
              "h-full w-full object-cover",
              !unlocked && "grayscale"
            )}
          />
        </div>

        <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
          {description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className={cx(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
              unlocked
                ? "bg-success-background text-success"
                : "bg-surface text-text-muted"
            )}
          >
            {unlocked ? (
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            ) : (
              <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
            )}
            {unlocked ? t("ranks.unlocked") : t("ranks.locked")}
          </span>
          {isCurrent ? (
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-white">
              {t("ranks.current")}
            </span>
          ) : null}
        </div>

        <p className="text-xs text-text-muted">
          {t("ranks.requiresScore", { score: rank.minScore })}
        </p>

        <Button
          variant="outline"
          color="neutral"
          className="mt-1 w-full"
          onClick={onClose}
        >
          {t("ranks.close")}
        </Button>
      </div>
    </Sheet>
  );
}

interface RankHoverCardProps {
  rank: RankDefinition;
  unlocked: boolean;
  anchor: DOMRect | null;
  open: boolean;
}

/** Desktop-only hover preview with title + description. */
export function RankHoverCard({
  rank,
  unlocked,
  anchor,
  open,
}: RankHoverCardProps) {
  const { t } = useI18n();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted || !anchor) return null;

  const title = t(`ranks.items.${rank.id}.title`);
  const description = t(`ranks.items.${rank.id}.description`);
  const gap = 10;
  const width = 240;
  const left = Math.min(
    Math.max(12, anchor.left + anchor.width / 2 - width / 2),
    window.innerWidth - width - 12
  );
  const placeAbove = anchor.top > 180;
  const top = placeAbove ? anchor.top - gap : anchor.bottom + gap;

  return createPortal(
    <div
      role="tooltip"
      id={titleId}
      className="pointer-events-none fixed z-[110] hidden w-60 rounded-xl border border-border bg-surface-elevated p-3 shadow-[0_12px_32px_rgba(17,24,39,0.14)] md:block"
      style={{
        left,
        top,
        width,
        transform: placeAbove ? "translateY(-100%)" : undefined,
      }}
    >
      <div className="flex gap-2.5">
        <span
          className={cx(
            "h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-offset-1 ring-offset-surface-elevated",
            unlocked ? "ring-primary/35" : "ring-border"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rank.imageSrc}
            alt=""
            className={cx(
              "h-full w-full object-cover",
              !unlocked && "grayscale"
            )}
          />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text">{title}</p>
          <p className="mt-0.5 text-xs leading-snug text-text-secondary">
            {description}
          </p>
          <p className="mt-1.5 text-[11px] font-medium tabular-nums text-text-muted">
            {t("ranks.requiresScore", { score: rank.minScore })}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
