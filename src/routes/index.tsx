import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass, Mountain, Route as RouteIcon, Sparkles } from "lucide-react";

import heroImg from "@/assets/hero-ridge.jpg";
import { ADVENTURES } from "@/lib/data";
import { AdventureCard } from "@/components/AdventureCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wandrly — Plan bold, off-the-map adventures" },
      {
        name: "description",
        content:
          "Discover hidden-gem hikes, road trips and backpacking routes, then build the itinerary, packing list and budget in one place.",
      },
      { property: "og:title", content: "Wandrly — Plan bold, off-the-map adventures" },
      {
        property: "og:description",
        content: "An adventure discovery engine and trip planner for people who skip the tour bus.",
      },
    ],
  }),
  component: Landing,
});

const PILLARS = [
  {
    icon: Compass,
    title: "Discovery deck",
    body: "Swipe through routes filtered by difficulty, season and budget. Hidden gems ranked above tourist traps.",
  },
  {
    icon: RouteIcon,
    title: "Route builder",
    body: "Drag stops between days, watch the line redraw on the map and see distance and drive time update.",
  },
  {
    icon: Mountain,
    title: "Field-ready prep",
    body: "Packing lists generated for the trip type, a budget breakdown and a journal for after the fact.",
  },
];

function Landing() {
  const featured = ADVENTURES.filter((a) => a.hiddenGem).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate flex min-h-[86vh] items-end overflow-hidden">
        <img
          src={heroImg}
          alt="Hiker on a mountain ridge at sunset"
          width={1920}
          height={1280}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/90 via-foreground/45 to-foreground/25" />
        <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-24 sm:px-6 md:pb-24">
          <p className="eyebrow animate-fade-in text-primary-foreground/80">
            Adventure discovery + trip planner
          </p>
          <h1 className="animate-fade-up mt-4 max-w-3xl font-display text-[2.75rem] font-semibold leading-[0.95] text-primary-foreground sm:text-6xl md:text-7xl">
            Go where the guidebooks stop.
          </h1>
          <p className="animate-fade-up mt-5 max-w-xl text-base text-primary-foreground/85 md:text-lg">
            Wandrly finds the ridge walks, mail-boat islands and river valleys that never make the
            top-ten lists — then helps you plan every day of getting there.
          </p>
          <div className="animate-fade-up mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link to="/explore">
                Start exploring <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 border-primary-foreground/40 bg-background/10 px-6 text-base text-primary-foreground hover:bg-background/20 hover:text-primary-foreground"
            >
              <Link to="/plan">Build a route</Link>
            </Button>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-primary-foreground/20 pt-6 text-primary-foreground">
            {[
              ["120+", "routes mapped"],
              ["48", "hidden gems"],
              ["0", "cruise ports"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-2xl">{n}</dt>
                <dd className="text-xs text-primary-foreground/70">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 md:py-24">
        <div className="grid gap-4 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="card-lift rounded-2xl border border-border bg-card p-6 shadow-lift"
            >
              <span className="flex size-11 items-center justify-center rounded-xl trail-gradient">
                <Icon className="size-5 text-primary-foreground" />
              </span>
              <h3 className="mt-4 font-display text-xl">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="sand-gradient border-y border-border py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-2 text-accent">
                <Sparkles className="size-3.5" /> Hidden gems
              </p>
              <h2 className="mt-2 max-w-lg font-display text-3xl md:text-4xl">
                Three routes almost nobody has on their list
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/explore">
                See the full deck <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((adv) => (
              <AdventureCard key={adv.id} adv={adv} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 md:py-24">
        <div className="relative overflow-hidden rounded-3xl trail-gradient px-6 py-14 text-center md:px-16">
          <h2 className="mx-auto max-w-2xl font-display text-3xl text-primary-foreground md:text-5xl">
            Your next trip should be a story, not a checklist.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/85">
            Save adventures, drag them into days, split the budget and pack the right gear.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-7 text-base">
            <Link to="/trips">Open my trips</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
