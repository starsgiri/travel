import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, Mountain, Route as RouteIcon, Sparkles } from "lucide-react";

import { ADVENTURES, ADVENTURE_TYPES } from "@/lib/data";
import { budgetTotal, tripStatus, useTrips } from "@/lib/trips";
import { AdventureCard } from "@/components/AdventureCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & preferences — Wandrly" },
      {
        name: "description",
        content:
          "Tune your adventure preferences — type, fitness level, daily budget and group size — to sharpen recommendations.",
      },
      { property: "og:title", content: "Profile & preferences — Wandrly" },
      {
        property: "og:description",
        content: "Your traveller profile, stats and saved adventures.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, updateProfile, trips, saved } = useTrips();
  const past = trips.filter((t) => tripStatus(t) === "past");
  const totalSpend = past.reduce((n, t) => n + budgetTotal(t.budget), 0);
  const savedAdvs = ADVENTURES.filter((a) => saved.includes(a.id));

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex size-20 items-center justify-center rounded-full trail-gradient font-display text-2xl text-primary-foreground">
          {profile.name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </div>
        <div>
          <h1 className="font-display text-3xl md:text-4xl">{profile.name}</h1>
          <p className="text-sm text-muted-foreground">
            {profile.handle} · {profile.homeBase}
          </p>
        </div>
      </div>
      <p className="mt-4 max-w-xl text-sm text-muted-foreground">{profile.bio}</p>

      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          { icon: RouteIcon, label: "Trips planned", value: trips.length },
          { icon: Mountain, label: "Adventures done", value: past.length },
          { icon: Bookmark, label: "Saved ideas", value: savedAdvs.length },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <Icon className="size-4 text-accent" />
            <p className="mt-2 font-display text-2xl">{value}</p>
            <p className="text-[11px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      {past.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          ${totalSpend.toLocaleString()} spent across finished trips.
        </p>
      )}

      <section className="mt-10 space-y-5 rounded-2xl border border-border bg-card p-5 md:p-6">
        <h2 className="font-display text-2xl">Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="handle">Handle</Label>
            <Input
              id="handle"
              value={profile.handle}
              onChange={(e) => updateProfile({ handle: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="home">Home base</Label>
            <Input
              id="home"
              value={profile.homeBase}
              onChange={(e) => updateProfile({ homeBase: e.target.value })}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              rows={3}
              value={profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
            />
          </div>
        </div>
      </section>

      <section className="mt-6 space-y-6 rounded-2xl border border-border bg-card p-5 md:p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-accent" />
          <h2 className="font-display text-2xl">Adventure preferences</h2>
        </div>

        <div>
          <p className="eyebrow mb-2 text-muted-foreground">Favourite types</p>
          <div className="flex flex-wrap gap-2">
            {ADVENTURE_TYPES.map((t) => {
              const active = profile.preferredTypes.includes(t);
              return (
                <button
                  key={t}
                  onClick={() =>
                    updateProfile({
                      preferredTypes: active
                        ? profile.preferredTypes.filter((x) => x !== t)
                        : [...profile.preferredTypes, t],
                    })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                    active
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-2 text-muted-foreground">Fitness level</p>
          <div className="flex flex-wrap gap-2">
            {(["casual", "active", "athletic"] as const).map((f) => (
              <button
                key={f}
                onClick={() => updateProfile({ fitness: f })}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  profile.fitness === f
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="eyebrow text-muted-foreground">Budget per day</span>
            <span className="font-medium">${profile.budgetPerDay}</span>
          </div>
          <Slider
            value={[profile.budgetPerDay]}
            min={30}
            max={400}
            step={10}
            onValueChange={(v) => updateProfile({ budgetPerDay: v[0] ?? 120 })}
          />
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="eyebrow text-muted-foreground">Usual group size</span>
            <span className="font-medium">{profile.groupSize}</span>
          </div>
          <Slider
            value={[profile.groupSize]}
            min={1}
            max={8}
            step={1}
            onValueChange={(v) => updateProfile({ groupSize: v[0] ?? 2 })}
          />
        </div>

        <Button asChild variant="secondary">
          <Link to="/explore">See matching adventures</Link>
        </Button>
      </section>

      {savedAdvs.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl">Saved for later</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {savedAdvs.map((adv) => (
              <AdventureCard key={adv.id} adv={adv} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
