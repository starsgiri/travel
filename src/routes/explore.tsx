import { createFileRoute } from "@tanstack/react-router";
import { Dices, LayoutGrid, Layers } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  ADVENTURES,
  ADVENTURE_TYPES,
  DIFFICULTIES,
  SEASONS,
  type AdventureType,
  type Difficulty,
  type Season,
} from "@/lib/data";
import { useTrips } from "@/lib/trips";
import { AdventureCard } from "@/components/AdventureCard";
import { SwipeDeck } from "@/components/SwipeDeck";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore adventures — Wandrly" },
      {
        name: "description",
        content:
          "Swipe a deck of offbeat adventures filtered by difficulty, duration, budget and season.",
      },
      { property: "og:title", content: "Explore adventures — Wandrly" },
      {
        property: "og:description",
        content: "A discovery deck of hikes, road trips and hidden gems worth the detour.",
      },
    ],
  }),
  component: Explore,
});

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Explore() {
  const { profile } = useTrips();
  const [types, setTypes] = useState<AdventureType[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty[]>([]);
  const [season, setSeason] = useState<Season[]>([]);
  const [maxDays, setMaxDays] = useState(10);
  const [maxBudget, setMaxBudget] = useState(2000);
  const [view, setView] = useState<"deck" | "grid">("deck");
  const [surprise, setSurprise] = useState<string | null>(null);

  function toggle<T>(list: T[], set: (v: T[]) => void, value: T) {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  const filtered = useMemo(
    () =>
      ADVENTURES.filter(
        (a) =>
          (!types.length || types.includes(a.type)) &&
          (!difficulty.length || difficulty.includes(a.difficulty)) &&
          (!season.length || a.seasons.some((s) => season.includes(s))) &&
          a.days <= maxDays &&
          a.budget <= maxBudget,
      ),
    [types, difficulty, season, maxDays, maxBudget],
  );

  const recommended = useMemo(
    () =>
      [...ADVENTURES]
        .map((a) => ({
          a,
          score:
            (profile.preferredTypes.includes(a.type) ? 3 : 0) +
            (a.hiddenGem ? 2 : 0) +
            (a.budget / Math.max(a.days, 1) <= profile.budgetPerDay ? 2 : 0) +
            (profile.fitness === "athletic"
              ? a.difficulty === "expedition" || a.difficulty === "hard"
                ? 1.5
                : 0
              : profile.fitness === "casual"
                ? a.difficulty === "easy"
                  ? 1.5
                  : 0
                : a.difficulty === "moderate"
                  ? 1.5
                  : 0),
        }))
        .sort((x, y) => y.score - x.score)
        .slice(0, 3)
        .map((x) => x.a),
    [profile],
  );

  const surpriseAdv = ADVENTURES.find((a) => a.id === surprise);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">Discovery</p>
          <h1 className="mt-2 font-display text-3xl md:text-5xl">Find your next detour</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {filtered.length} routes match your filters. Swipe the deck or scan the grid.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const pool = filtered.length ? filtered : ADVENTURES;
              const pick = pool[Math.floor(Math.random() * pool.length)];
              if (!pick) return;
              setSurprise(pick.id);
              toast(`Surprise: ${pick.title}`, { description: pick.location });
            }}
          >
            <Dices className="mr-2 size-4" /> Surprise me
          </Button>
          <Button
            variant="secondary"
            onClick={() => setView((v) => (v === "deck" ? "grid" : "deck"))}
          >
            {view === "deck" ? (
              <>
                <LayoutGrid className="mr-2 size-4" /> Grid
              </>
            ) : (
              <>
                <Layers className="mr-2 size-4" /> Deck
              </>
            )}
          </Button>
        </div>
      </div>

      {surpriseAdv && (
        <div className="animate-fade-up mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <p className="eyebrow text-accent">Random pick</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-[220px_1fr] sm:items-center">
            <img
              src={surpriseAdv.image}
              alt={surpriseAdv.title}
              loading="lazy"
              width={1024}
              height={1280}
              className="h-32 w-full rounded-xl object-cover sm:h-28"
            />
            <div>
              <h2 className="font-display text-2xl">{surpriseAdv.title}</h2>
              <p className="text-sm text-muted-foreground">{surpriseAdv.location}</p>
              <p className="mt-2 text-sm">{surpriseAdv.blurb}</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Filters */}
        <aside className="space-y-6 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24 lg:self-start">
          <div>
            <p className="eyebrow mb-2 text-muted-foreground">Type</p>
            <div className="flex flex-wrap gap-2">
              {ADVENTURE_TYPES.map((t) => (
                <Chip key={t} active={types.includes(t)} onClick={() => toggle(types, setTypes, t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-2 text-muted-foreground">Difficulty</p>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <Chip
                  key={d}
                  active={difficulty.includes(d)}
                  onClick={() => toggle(difficulty, setDifficulty, d)}
                >
                  {d}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-2 text-muted-foreground">Season</p>
            <div className="flex flex-wrap gap-2">
              {SEASONS.map((s) => (
                <Chip
                  key={s}
                  active={season.includes(s)}
                  onClick={() => toggle(season, setSeason, s)}
                >
                  {s}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="eyebrow text-muted-foreground">Max days</span>
              <span className="font-medium">{maxDays}</span>
            </div>
            <Slider
              value={[maxDays]}
              min={2}
              max={12}
              step={1}
              onValueChange={(v) => setMaxDays(v[0] ?? 10)}
            />
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="eyebrow text-muted-foreground">Max budget</span>
              <span className="font-medium">${maxBudget}</span>
            </div>
            <Slider
              value={[maxBudget]}
              min={300}
              max={2000}
              step={50}
              onValueChange={(v) => setMaxBudget(v[0] ?? 2000)}
            />
          </div>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              setTypes([]);
              setDifficulty([]);
              setSeason([]);
              setMaxDays(12);
              setMaxBudget(2000);
            }}
          >
            Reset filters
          </Button>
        </aside>

        <div>
          {view === "deck" ? (
            <div className="mx-auto max-w-md">
              <SwipeDeck deck={filtered} />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((adv) => (
                <AdventureCard key={adv.id} adv={adv} />
              ))}
            </div>
          )}

          <section className="mt-14">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-2xl">Matched to your profile</h2>
              <Badge variant="secondary">Smart picks</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Based on {profile.preferredTypes.join(" + ")}, ${profile.budgetPerDay}/day and a{" "}
              {profile.fitness} fitness level.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recommended.map((adv) => (
                <AdventureCard key={adv.id} adv={adv} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
