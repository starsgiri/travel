import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bookmark, CalendarDays, Copy, MapPin, Plus, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ADVENTURES } from "@/lib/data";
import { budgetTotal, tripStatus, useTrips, type Trip } from "@/lib/trips";
import { AdventureCard } from "@/components/AdventureCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/trips/")({
  head: () => ({
    meta: [
      { title: "My trips — Wandrly" },
      {
        name: "description",
        content:
          "Your dashboard of upcoming, ongoing and past adventures, saved routes and community trip templates.",
      },
      { property: "og:title", content: "My trips — Wandrly" },
      {
        property: "og:description",
        content: "Track upcoming, ongoing and past adventures in one dashboard.",
      },
    ],
  }),
  component: TripsDashboard,
});

const TEMPLATES = [
  { advId: "karakoram", author: "@dustandaltitude", clones: 214, days: 10 },
  { advId: "faroe-ferry", author: "@northof60", clones: 168, days: 6 },
  { advId: "kyushu", author: "@onsenloop", clones: 132, days: 6 },
];

function TripCard({ trip, onDelete }: { trip: Trip; onDelete: () => void }) {
  const status = tripStatus(trip);
  const packed = trip.packing.filter((p) => p.done).length;
  return (
    <article className="card-lift group overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
      <div className="relative h-40 overflow-hidden">
        <img
          src={trip.image}
          alt={trip.title}
          loading="lazy"
          width={1024}
          height={1280}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 to-transparent" />
        <Badge
          className={
            status === "ongoing"
              ? "absolute left-3 top-3 bg-accent text-accent-foreground hover:bg-accent"
              : "absolute left-3 top-3 bg-background/90 text-foreground hover:bg-background"
          }
        >
          {status}
        </Badge>
        <div className="absolute inset-x-4 bottom-3">
          <h3 className="font-display text-lg text-primary-foreground">{trip.title}</h3>
          <p className="flex items-center gap-1 text-xs text-primary-foreground/80">
            <MapPin className="size-3" /> {trip.location}
          </p>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" /> {trip.startDate} → {trip.endDate}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" /> {trip.groupSize}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {trip.days.length} days · {trip.days.reduce((n, d) => n + d.stops.length, 0)} stops
          </span>
          <span>${budgetTotal(trip.budget).toLocaleString()}/person</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${(packed / Math.max(trip.packing.length, 1)) * 100}%` }}
          />
        </div>
        <p className="text-[11px] text-muted-foreground">
          {packed}/{trip.packing.length} packed
        </p>
        <div className="flex gap-2 pt-1">
          <Button asChild size="sm" className="flex-1">
            <Link to="/trips/$tripId" params={{ tripId: trip.id }}>
              Open <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
          <Button size="sm" variant="outline" onClick={onDelete} aria-label="Delete trip">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}

function TripsDashboard() {
  const { trips, saved, deleteTrip, createTrip, createBlankTrip } = useTrips();
  const [tab, setTab] = useState("upcoming");

  const grouped = {
    upcoming: trips.filter((t) => tripStatus(t) === "upcoming"),
    ongoing: trips.filter((t) => tripStatus(t) === "ongoing"),
    past: trips.filter((t) => tripStatus(t) === "past"),
  };
  const savedAdvs = ADVENTURES.filter((a) => saved.includes(a.id));

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent">Dashboard</p>
          <h1 className="mt-2 font-display text-3xl md:text-5xl">My trips</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {trips.length} routes on the board · {savedAdvs.length} saved ideas
          </p>
        </div>
        <Button onClick={() => createBlankTrip("Untitled route", "Somewhere wild", "hiking")}>
          <Plus className="mr-2 size-4" /> New trip
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-8">
        <TabsList>
          {(["upcoming", "ongoing", "past"] as const).map((k) => (
            <TabsTrigger key={k} value={k} className="capitalize">
              {k} ({grouped[k].length})
            </TabsTrigger>
          ))}
        </TabsList>
        {(["upcoming", "ongoing", "past"] as const).map((k) => (
          <TabsContent key={k} value={k} className="mt-6">
            {grouped[k].length ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {grouped[k].map((trip) => (
                  <TripCard key={trip.id} trip={trip} onDelete={() => deleteTrip(trip.id)} />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                Nothing {k} yet.
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <section className="mt-14">
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <Bookmark className="size-5 text-accent" /> Saved adventures
        </h2>
        {savedAdvs.length ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedAdvs.map((adv) => (
              <AdventureCard key={adv.id} adv={adv} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            Nothing saved yet —{" "}
            <Link to="/explore" className="text-accent underline">
              swipe the deck
            </Link>
            .
          </p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl">Community templates</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Routes other travellers published. Clone one into your own planner and edit freely.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {TEMPLATES.map((tpl) => {
            const adv = ADVENTURES.find((a) => a.id === tpl.advId);
            if (!adv) return null;
            return (
              <div
                key={tpl.advId}
                className="flex gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <img
                  src={adv.image}
                  alt={adv.title}
                  loading="lazy"
                  width={1024}
                  height={1280}
                  className="size-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base">{adv.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {tpl.author} · {tpl.clones} clones
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-2"
                    onClick={() => {
                      createTrip(adv, tpl.days);
                      toast.success("Cloned into your planner");
                    }}
                  >
                    <Copy className="mr-1.5 size-3.5" /> Clone
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
