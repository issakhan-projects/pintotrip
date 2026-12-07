"use client";

import { useRouter } from "next/navigation";
import { Gift, Sparkles, Timer, X } from "lucide-react";
import { Button } from "@/components/ui";
import { Sheet } from "@/components/ui/Sheet";
import { useI18n } from "@/i18n";

interface WelcomeDiscountSheetProps {
  open: boolean;
  onClose: () => void;
  /** When true, primary CTA navigates to /pricing. */
  allowNavigateToPricing?: boolean;
}

/**
 * Post-registration welcome gift: 10% off for 3 days.
 * Sheet = bottom sheet on mobile, centered panel on desktop.
 */
export function WelcomeDiscountSheet({
  open,
  onClose,
  allowNavigateToPricing = true,
}: WelcomeDiscountSheetProps) {
  const { t } = useI18n();
  const router = useRouter();

  function handleExplorePlans() {
    onClose();
    if (allowNavigateToPricing) {
      router.push("/pricing");
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      showClose={false}
      size="sm"
      className="overflow-hidden md:max-w-md"
      bodyClassName="!p-0"
    >
      <div className="relative overflow-hidden">
        {/* Atmospheric header */}
        <div
          className="relative px-5 pb-8 pt-5 text-center text-white"
          style={{
            background:
              "radial-gradient(120% 90% at 50% -10%, #2b7fff 0%, #1447e6 52%, #193cb8 100%)",
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 top-6 h-28 w-28 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-8 bottom-0 h-32 w-32 rounded-full bg-primary-light/30 blur-3xl"
          />

          <div className="relative flex justify-end">
            <button
              type="button"
              aria-label={t("common.close")}
              onClick={onClose}
              className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="landing-pin-drop relative mx-auto mt-1 flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden
              className="splash-ring absolute inset-0 rounded-full border border-white/35"
            />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-[0_8px_28px_rgba(0,0,0,0.2)] backdrop-blur-sm">
              <Gift className="h-7 w-7 text-white" aria-hidden />
            </span>
            <Sparkles
              aria-hidden
              className="landing-float absolute -right-1 -top-1 h-4 w-4 text-amber-200"
            />
          </div>

          <p className="landing-fade-up mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {t("auth.welcomeDiscount.eyebrow")}
          </p>

          <p
            className="landing-fade-up mt-2 font-[family-name:var(--font-lobster)] text-6xl leading-none tracking-wide text-white sm:text-7xl"
            style={{ animationDelay: "80ms" }}
          >
            {t("auth.welcomeDiscount.percent")}
          </p>

          <h2
            className="landing-fade-up mt-2 text-xl font-semibold tracking-tight text-white"
            style={{ animationDelay: "120ms" }}
          >
            {t("auth.welcomeDiscount.title")}
          </h2>

          <p
            className="landing-fade-up mx-auto mt-2 max-w-[18rem] text-sm leading-relaxed text-white/80"
            style={{ animationDelay: "160ms" }}
          >
            {t("auth.welcomeDiscount.subtitle")}
          </p>

          <div
            className="landing-fade-up mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
            style={{ animationDelay: "200ms" }}
          >
            <Timer className="h-3.5 w-3.5 text-amber-200" aria-hidden />
            {t("auth.welcomeDiscount.expires")}
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 md:pb-5">
          <p className="text-center text-sm leading-relaxed text-text-secondary">
            {t("auth.welcomeDiscount.body")}
          </p>

          <div className="flex flex-col gap-2.5">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              iconRight={Sparkles}
              onClick={handleExplorePlans}
            >
              {t("auth.welcomeDiscount.cta")}
            </Button>
            <Button variant="ghost" color="neutral" fullWidth onClick={onClose}>
              {t("auth.welcomeDiscount.dismiss")}
            </Button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
