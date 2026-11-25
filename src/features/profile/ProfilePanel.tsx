"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import {
  ChartColumn,
  CreditCard,
  Crown,
  FileText,
  Globe2,
  LogOut,
  Pencil,
  Settings,
  Users,
} from "lucide-react";
import type { User } from "firebase/auth";
import type { SavedLocation } from "@/hooks/useLocations";
import { useFavoriteCities } from "@/hooks/useFavoriteCities";
import { useTrips } from "@/hooks/useTrips";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAnalytics } from "@/hooks/useAnalytics";
import { AnalyticsEvents } from "@/types/analytics";
import {
  BadgesPreview,
  BadgesView,
  buildBadgeActivityStats,
  evaluateBadges,
  findNewlyEarnedBadgeIds,
  syncEarnedBadges,
} from "@/features/badges";
import { evaluateRank } from "@/features/ranks";
import { computePlaceStats } from "@/features/places/groupLocations";
import { AiCreditsCard } from "@/features/profile/AiCreditsCard";
import { ProfileMenuRow } from "@/features/profile/ProfileMenuRow";
import { ProfileSubView } from "@/features/profile/ProfileSubView";
import { ProfileDashboardsView } from "@/features/profile/ProfileDashboardsView";
import { TravelPreferencesView } from "@/features/profile/TravelPreferencesView";
import { AccountView } from "@/features/profile/AccountView";
import { SubscriptionView } from "@/features/profile/SubscriptionView";
import { SettingsView } from "@/features/profile/SettingsView";
import { MyDocumentsView } from "@/features/profile/MyDocumentsView";
import {
  CountriesListView,
  PlacesFilterView,
} from "@/features/profile/TravelLists";
import { LegalContent, LegalLinks } from "@/features/profile/LegalLinks";
import { SupportView } from "@/features/profile/SupportView";
import { InviteFriendsSheet } from "@/features/referral";
import { LanguageMenu } from "@/components/LanguageMenu";
import { useI18n } from "@/i18n";
import type { UiLocaleCode } from "@/i18n/locales";
import { updateUserProfile } from "@/services/users";
import { REFERRAL_REWARD_AI_CREDITS } from "@/types/credits";

type ProfileView =
  | "home"
  | "countries"
  | "visited"
  | "dashboards"
  | "travel"
  | "documents"
  | "badges"
  | "account"
  | "subscription"
  | "settings"
  | "help"
  | "privacy"
  | "terms"
  | "about";

interface ProfilePanelProps {
  user: User;
  locations: SavedLocation[];
  locationsLoading?: boolean;
  onLogout: () => void;
  onOpenPlaces: () => void;
  onExploreMap: () => void;
}

export function ProfilePanel({
  user,
  locations,
  locationsLoading,
  onLogout,
  onOpenPlaces,
  onExploreMap,
}: ProfilePanelProps) {
  const router = useRouter();
  const { t } = useI18n();
  const { trackEvent, resetAnalytics } = useAnalytics();
  const { profile, loading: profileLoading } = useUserProfile(user);
  const { trips } = useTrips(user.uid);
  const { favoriteCities } = useFavoriteCities(user.uid);
  const [view, setView] = useState<ProfileView>("home");
  const [inviteOpen, setInviteOpen] = useState(false);
  const trackedUnlocksRef = useRef<Set<string>>(new Set());

  async function persistLocale(code: UiLocaleCode) {
    if (!profile) return;
    try {
      await updateUserProfile(user.uid, {
        preferences: {
          emailSubscription: profile.preferences?.emailSubscription ?? true,
          language: code,
          timezone:
            profile.preferences?.timezone ??
            Intl.DateTimeFormat().resolvedOptions().timeZone,
          temperatureUnit: profile.preferences?.temperatureUnit ?? "celsius",
          distanceUnit: profile.preferences?.distanceUnit ?? "km",
          timeFormat: profile.preferences?.timeFormat ?? "24h",
        },
      });
    } catch {
      // Locale already applied in UI; profile sync can retry later.
    }
  }

  const stats = useMemo(() => computePlaceStats(locations), [locations]);
  const visitedLocations = useMemo(
    () => locations.filter((l) => l.status === "visited"),
    [locations]
  );

  const activityStats = useMemo(
    () =>
      buildBadgeActivityStats({
        locations,
        trips,
        favoriteCities,
        profile,
      }),
    [locations, trips, favoriteCities, profile]
  );

  const badgeProgress = useMemo(
    () => evaluateBadges(activityStats, profile?.earnedBadges),
    [activityStats, profile?.earnedBadges]
  );

  const rankProgress = useMemo(
    () =>
      evaluateRank({
        locations,
        trips,
        favoriteCities,
        profile,
      }),
    [locations, trips, favoriteCities, profile]
  );

  useEffect(() => {
    trackEvent(AnalyticsEvents.PROFILE_OPENED);
  }, [trackEvent]);

  useEffect(() => {
    if (!profile) return;
    const newly = findNewlyEarnedBadgeIds(
      badgeProgress,
      profile.earnedBadges
    ).filter((id) => !trackedUnlocksRef.current.has(id));
    if (newly.length === 0) return;
    for (const badgeId of newly) {
      trackedUnlocksRef.current.add(badgeId);
      trackEvent(AnalyticsEvents.BADGE_UNLOCKED, { badgeId });
    }
    void syncEarnedBadges({
      userId: user.uid,
      progress: badgeProgress,
      earnedBadges: profile.earnedBadges,
    }).catch(() => {
      // Unlock UI still reflects live activity; persist can retry later.
    });
  }, [badgeProgress, profile, trackEvent, user.uid]);

  const displayName = profile
    ? [profile.name, profile.lastname].filter(Boolean).join(" ").trim()
    : user.displayName || user.email?.split("@")[0] || t("profile.travelerFallback");
  const email = profile?.email || user.email || "";
  const rawPhotoUrl = profile?.photoUrl || user.photoURL || "";
  const [photoFailed, setPhotoFailed] = useState(false);
  const photoUrl = photoFailed ? "" : rawPhotoUrl;
  const initial = (displayName || t("profile.travelerFallback")).charAt(0).toUpperCase();
  const plan = profile?.subscription?.plan ?? "free";
  const planName = t(`profile.plans.${plan}.name`);
  const isPaidPlan = plan === "plus" || plan === "pro";
  const balance = profile?.aiCreditsBalance ?? 0;

  useEffect(() => {
    setPhotoFailed(false);
  }, [rawPhotoUrl]);

  function openStat(stat: "countries" | "places" | "visited") {
    trackEvent(AnalyticsEvents.PROFILE_STATISTICS_CLICKED, { stat });
    if (stat === "places") {
      onOpenPlaces();
      return;
    }
    setView(stat);
  }

  function openMenu(next: ProfileView, event: string) {
    trackEvent(event);
    setView(next);
  }

  async function handleLogout() {
    trackEvent(AnalyticsEvents.LOGOUT_COMPLETED);
    resetAnalytics();
    onLogout();
  }

  if (view !== "home") {
    const titles: Record<Exclude<ProfileView, "home">, string> = {
      countries: t("profile.titles.countries"),
      visited: t("profile.titles.visited"),
      dashboards: t("profile.titles.dashboards"),
      travel: t("profile.titles.travel"),
      documents: t("profile.titles.documents"),
      badges: t("profile.titles.badges"),
      account: t("profile.titles.account"),
      subscription: t("profile.titles.subscription"),
      settings: t("profile.titles.settings"),
      help: t("profile.titles.help"),
      privacy: t("profile.titles.privacy"),
      terms: t("profile.titles.terms"),
      about: t("profile.titles.about"),
    };

    return (
      <ProfileSubView title={titles[view]} onBack={() => setView("home")}>
        {view === "countries" ? (
          <CountriesListView
            locations={locations}
            onExploreMap={onExploreMap}
          />
        ) : null}
        {view === "visited" ? (
          <PlacesFilterView
            locations={visitedLocations}
            emptyTitle={t("profile.visitedEmptyTitle")}
            emptyBody={t("profile.visitedEmptyBody")}
            onExploreMap={onExploreMap}
          />
        ) : null}
        {view === "dashboards" ? (
          <ProfileDashboardsView
            userId={user.uid}
            trips={trips}
            favoriteCities={favoriteCities}
            profile={profile}
            rankProgressFallback={rankProgress}
            onExploreMap={onExploreMap}
          />
        ) : null}
        {view === "travel" && profile ? (
          <TravelPreferencesView
            userId={user.uid}
            profile={profile}
            onSaved={() => undefined}
          />
        ) : null}
        {view === "documents" ? (
          <MyDocumentsView userId={user.uid} />
        ) : null}
        {view === "badges" ? <BadgesView progress={badgeProgress} /> : null}
        {view === "account" && profile ? (
          <AccountView
            user={user}
            profile={profile}
            onSaved={() => undefined}
          />
        ) : null}
        {view === "subscription" && profile ? (
          <SubscriptionView userId={user.uid} profile={profile} />
        ) : null}
        {view === "settings" && profile ? (
          <SettingsView
            userId={user.uid}
            profile={profile}
            onSaved={() => undefined}
          />
        ) : null}
        {view === "help" ? (
          <SupportView userId={user.uid} userEmail={email} />
        ) : null}
        {view === "privacy" || view === "terms" || view === "about" ? (
          <LegalContent page={view} />
        ) : null}
        {(view === "travel" ||
          view === "account" ||
          view === "subscription" ||
          view === "settings") &&
        !profile &&
        !profileLoading ? (
          <p className="text-sm text-text-secondary">
            {t("profile.loadError")}
          </p>
        ) : null}
      </ProfileSubView>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-4 pb-28 pt-6 md:px-8">
      <div className="mx-auto w-full max-w-lg md:max-w-none">
        {profileLoading || locationsLoading ? (
          <div className="animate-pulse rounded-3xl border border-border bg-surface-elevated p-5 shadow-sm">
            <div className="flex gap-5">
              <div className="h-24 w-24 shrink-0 rounded-full bg-surface" />
              <div className="min-w-0 flex-1 space-y-3 pt-1">
                <div className="h-5 w-36 rounded bg-surface" />
                <div className="h-4 w-48 rounded bg-surface" />
                <div className="h-14 rounded-2xl bg-surface" />
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-surface" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-border bg-surface-elevated shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
              <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex shrink-0 flex-col items-center text-center sm:w-[9.75rem]">
                  <div className="relative">
                    {photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photoUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={() => setPhotoFailed(true)}
                        className="h-24 w-24 rounded-full bg-primary-tint object-cover ring-4 ring-white md:h-32 md:w-32"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-tint text-2xl font-semibold text-primary ring-4 ring-white md:h-32 md:w-32">
                        {initial}
                      </div>
                    )}
                    {isPaidPlan ? (
                      <span className="absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#FDE3A1] px-2.5 py-0.5 text-[11px] font-semibold text-[#78590C] shadow-sm">
                        <Crown className="h-3 w-3" strokeWidth={2.5} aria-hidden />
                        {planName}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-4 max-w-[9rem] text-xs leading-snug text-text-muted">
                    {t("profile.tagline")}
                  </p>
                </div>

                <div
                  className="hidden w-px shrink-0 self-stretch bg-divider sm:block"
                  aria-hidden
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-bold tracking-tight text-text">
                        {displayName}
                      </h2>
                      {email ? (
                        <p className="mt-0.5 truncate text-sm text-text-secondary">
                          {email}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <LanguageMenu
                        variant="nav"
                        onLocaleChange={(code) => void persistLocale(code)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          openMenu("account", AnalyticsEvents.ACCOUNT_OPENED)
                        }
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface hover:text-text"
                      >
                        <Pencil className="h-3 w-3" strokeWidth={2} aria-hidden />
                        {t("profile.edit")}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <AiCreditsCard
                      balance={balance}
                      plan={plan}
                      resetsAt={profile?.subscription?.currentPeriodEnd}
                      onUpgrade={() => {
                        trackEvent(AnalyticsEvents.UPGRADE_CLICKED, {
                          plan,
                          source: "ai_credits_card",
                        });
                        router.push("/pricing#credit-packs");
                      }}
                    />
                  </div>

                  <ProfileStatsBar
                    countries={stats.countries}
                    places={stats.places}
                    visited={stats.visited}
                    labels={{
                      countries: t("profile.stat.countries"),
                      places: t("profile.stat.places"),
                      visited: t("profile.stat.visited"),
                    }}
                    onSelect={openStat}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-divider px-5 py-3.5">
                <p className="text-xs italic text-text-muted">
                  {t("profile.quote")}
                </p>
                <div className="flex shrink-0 items-center gap-1.5 text-text-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/icon.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                  <span className="font-[family-name:var(--font-manrope)] text-[11px] font-semibold tracking-wide">
                    {t("app.brand")}
                  </span>
                </div>
              </div>
            </section>

            <BadgesPreview
              progress={badgeProgress}
              onOpen={() =>
                openMenu("badges", AnalyticsEvents.BADGES_OPENED)
              }
            />

            <button
              type="button"
              onClick={() => {
                trackEvent(AnalyticsEvents.INVITE_OPENED);
                setInviteOpen(true);
              }}
              className="mt-4 flex w-full items-center gap-3.5 rounded-2xl border border-primary/20 bg-primary-tint px-4 py-4 text-left transition-colors hover:bg-primary-tint/80"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                <Users className="h-5 w-5" strokeWidth={2} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-text">
                  {t("profile.invite.title")}
                </span>
                <span className="mt-0.5 block text-xs text-text-secondary">
                  {t("profile.invite.subtitle", {
                    n: REFERRAL_REWARD_AI_CREDITS,
                  })}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white">
                {t("profile.invite.cta")}
              </span>
            </button>

            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface-elevated">
              <ProfileMenuRow
                icon={<ChartColumn className="h-4 w-4" />}
                title={t("profile.menu.dashboards")}
                description={t("profile.menu.dashboardsDesc")}
                onClick={() =>
                  openMenu("dashboards", AnalyticsEvents.DASHBOARDS_OPENED)
                }
              />
              <ProfileMenuRow
                icon={<Globe2 className="h-4 w-4" />}
                title={t("profile.menu.travel")}
                description={t("profile.menu.travelDesc")}
                onClick={() =>
                  openMenu(
                    "travel",
                    AnalyticsEvents.TRAVEL_PREFERENCES_OPENED
                  )
                }
              />
              <ProfileMenuRow
                icon={<FileText className="h-4 w-4" />}
                title={t("profile.menu.documents")}
                description={t("profile.menu.documentsDesc")}
                onClick={() => setView("documents")}
              />
              <ProfileMenuRow
                icon={<CreditCard className="h-4 w-4" />}
                title={t("profile.menu.subscription")}
                description={t("profile.menu.subscriptionDesc")}
                onClick={() =>
                  openMenu("subscription", AnalyticsEvents.SUBSCRIPTION_OPENED)
                }
              />
              <ProfileMenuRow
                icon={<Settings className="h-4 w-4" />}
                title={t("profile.menu.settings")}
                description={t("profile.menu.settingsDesc")}
                onClick={() =>
                  openMenu("settings", AnalyticsEvents.SETTINGS_OPENED)
                }
              />
            </div>

            <div className="mt-6">
              <LegalLinks onOpen={(page) => setView(page)} />
            </div>

            <Button
              color="error"
              icon={LogOut}
              onClick={() => void handleLogout()}
              className="mt-8 w-full"
            >
              {t("profile.logOut")}
            </Button>
          </>
        )}
      </div>

      <InviteFriendsSheet
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </div>
  );
}

const STAT_SEGMENTS = [
  {
    key: "countries" as const,
    color: "#22C55E",
  },
  {
    key: "places" as const,
    color: "#7C3AED",
  },
  {
    key: "visited" as const,
    color: "#F59E0B",
  },
];

function ProfileStatsBar({
  countries,
  places,
  visited,
  labels,
  onSelect,
}: {
  countries: number;
  places: number;
  visited: number;
  labels: Record<"countries" | "places" | "visited", string>;
  onSelect: (stat: "countries" | "places" | "visited") => void;
}) {
  const values = { countries, places, visited };
  const total = countries + places + visited;
  const hasData = total > 0;

  return (
    <div className="mt-4 space-y-3">
      <div
        className="flex h-3 w-full gap-1 overflow-hidden"
        role="img"
        aria-label={`${labels.countries} ${countries}, ${labels.places} ${places}, ${labels.visited} ${visited}`}
      >
        {hasData
          ? STAT_SEGMENTS.map(({ key, color }) => {
              const value = values[key];
              if (value <= 0) return null;
              return (
                <button
                  key={key}
                  type="button"
                  title={`${labels[key]}: ${value}`}
                  onClick={() => onSelect(key)}
                  className="h-full min-w-2 rounded-full transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  style={{
                    flexGrow: value,
                    flexBasis: 0,
                    backgroundColor: color,
                  }}
                />
              );
            })
          : (
            <div className="h-full w-full rounded-full bg-surface" />
          )}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {STAT_SEGMENTS.map(({ key, color }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => onSelect(key)}
              className="inline-flex items-center gap-2 text-left transition-opacity hover:opacity-80"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden
              />
              <span className="text-xs text-text-secondary">
                <span className="font-semibold tabular-nums text-text">
                  {values[key]}
                </span>{" "}
                {labels[key]}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
