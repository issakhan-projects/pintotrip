"use client";

import { Suspense, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SplashScreen } from "@/components/SplashScreen";
import { AuthTabs } from "@/features/auth/AuthTabs";
import { useAuth } from "@/hooks/useAuth";

const AUTH_SIDE_IMAGE = "/login/map-pins.jpg";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/map");
    }
  }, [loading, user, router]);

  if (loading || user) {
    return <SplashScreen />;
  }

  return (
    <main className="flex min-h-dvh flex-1">
      <aside className="relative hidden w-[48%] overflow-hidden bg-[#f3f3f3] lg:block">
        <Image
          src={AUTH_SIDE_IMAGE}
          alt="Map with saved place pins"
          fill
          priority
          unoptimized
          className="object-cover object-center"
          sizes="48vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white from-15% via-white/70 via-45% to-transparent" />

        <div className="relative z-10 flex h-full min-h-dvh flex-col p-10 text-text">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-[family-name:var(--font-lobster)] text-xl font-normal tracking-wide text-accent"
          >
            <span className="inline-flex h-8 w-8 overflow-hidden rounded-full">
              <Image
                src="/icon.png?v=2"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 object-cover"
                priority
                unoptimized
              />
            </span>
            PinToTrip
          </Link>

          <div className="mt-auto max-w-md pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-landing-accent">
              Discover · Save · Explore
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
              Turn your travel inspiration into a real journey.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              See a place you love, find where it is, and save it to your map —
              so inspiration becomes your next trip.
            </p>

            <p
              className="mt-10 text-xl text-text-secondary"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontStyle: "italic",
              }}
            >
              Collect moments, not just photos.
            </p>
          </div>
        </div>
      </aside>

      <section className="relative flex flex-1 flex-col bg-surface">
        <div className="flex min-h-dvh flex-col items-center justify-safe-center px-6 py-12 sm:px-10 lg:min-h-full">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 font-[family-name:var(--font-lobster)] text-xl font-normal tracking-wide text-text lg:hidden"
          >
            <span className="inline-flex h-8 w-8 overflow-hidden rounded-full">
              <Image
                src="/icon.png?v=2"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 object-cover"
                unoptimized
              />
            </span>
            PinToTrip
          </Link>

          <Suspense
            fallback={
              <div className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-8 text-center text-sm text-text-secondary">
                Loading…
              </div>
            }
          >
            <AuthTabs />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
