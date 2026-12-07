"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { lockBodyScroll } from "@/lib/bodyScrollLock";
import { useI18n } from "@/i18n";
import { LANDING_IMAGES } from "./constants";

const STORAGE_KEY = "pintototrip.landing.scrollCta.dismissed";
const BOTTOM_THRESHOLD_PX = 120;

/**
 * Conversion popup — opens once when the visitor scrolls to the page end.
 */
export function LandingScrollCtaPopup() {
  const { t } = useI18n();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [backdropArmed, setBackdropArmed] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (sessionStorage.getItem(STORAGE_KEY) === "1") return;

    const maybeOpen = () => {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") return;

      const doc = document.documentElement;
      const scrolledToEnd =
        window.innerHeight + window.scrollY >=
        doc.scrollHeight - BOTTOM_THRESHOLD_PX;

      if (scrolledToEnd) {
        setOpen(true);
      }
    };

    maybeOpen();
    window.addEventListener("scroll", maybeOpen, { passive: true });
    window.addEventListener("resize", maybeOpen);

    return () => {
      window.removeEventListener("scroll", maybeOpen);
      window.removeEventListener("resize", maybeOpen);
    };
  }, [mounted]);

  useEffect(() => {
    if (!open) {
      setBackdropArmed(false);
      return;
    }

    const armId = window.setTimeout(() => setBackdropArmed(true), 120);
    const unlock = lockBodyScroll();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        sessionStorage.setItem(STORAGE_KEY, "1");
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(armId);
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function dismiss() {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label={t("landing.scrollCta.dismiss")}
        className="absolute inset-0 bg-text/40 backdrop-blur-[2px]"
        onClick={() => {
          if (backdropArmed) dismiss();
        }}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[1.75rem] bg-white shadow-[0_20px_60px_rgba(15,23,42,0.2)]"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="relative h-40 w-full sm:h-44">
          <Image
            src={LANDING_IMAGES.heroUnknownPlace}
            alt=""
            fill
            sizes="(max-width: 448px) 100vw, 448px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
          <button
            type="button"
            onClick={dismiss}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-text shadow-sm transition-colors hover:bg-white"
            aria-label={t("landing.scrollCta.dismiss")}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="px-6 pb-6 pt-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-landing-accent">
            {t("landing.scrollCta.eyebrow")}
          </p>
          <h2
            id={titleId}
            className="mt-2 text-xl font-semibold tracking-tight text-text sm:text-2xl"
          >
            {t("landing.scrollCta.title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {t("landing.scrollCta.body")}
          </p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/login"
              className="btn-landing h-11 flex-1 gap-2 px-5"
              onClick={dismiss}
            >
              {t("landing.nav.startForFree")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={dismiss}
              className="btn-landing-secondary h-11 flex-1 px-5"
            >
              {t("landing.scrollCta.later")}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
