import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Backpack,
  CalendarDays,
  MapPin,
  Share2,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from "recharts";
import { toast } from "sonner";

import { haversineKm, travelTime } from "@/lib/data";
import { budgetTotal, newId, tripStatus, useTrips } from "@/lib/trips";
import { MapPanel } from "@/components/MapPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/trips/$tripId")({
  head: () => ({
    meta: [
      { title: "Trip journal — Wandrly" },
      {
        name: "description",
        content:
          "The full picture of one adventure: route map, day-by-day stops, budget, packing progress and journal entries.",
      },
      { property: "og:title", content: "Trip journal — Wandrly" },
      {
        property: "og:description",
        content: "Route map, itinerary, budget and journal for a single adventure.",
      },
    ],
  }),
  component: TripDetail,
});

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
];

function TripDetail() {
  const { tripId } = useParams({ from: "/trips/$tripId" });
  const { trips, updateTrip } = useTrips();
  const trip = trips.find((t) => t.id === tripId);
  const [dayLabel, setDayLabel] = useState("Day 1");
  const [highlight, setHighlight] = useState("");
  const [text, setText] = useState("");

  if (!trip) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl">Trip not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been deleted from this device.
        </p>
        <Button asChild className="mt-6">
          <Link to="/trips">Back to my trips</Link>
        </Button>
      </div>
    );
  }

  const stops = trip.days.flatMap((d) => d.stops);
  const totalKm = stops.reduce((acc, s, i) => (i === 0 ? 0 : acc + haversineKm(stops[i - 1]!, s)), 0);
  const total = budgetTotal(trip.budget);
  const chartData = (["transport", "stay", "food", "activities"] as const).map((k) => ({
    name: k,
    value: trip.budget[k],
  }));
  const packed = trip.packing.filter((p) => p.done).length;

  return (
    <div>
      <section className="relative isolate flex min-h-[46vh] items-end overflow-hidden">
        <img
          src={trip.image}
          alt={trip.title}
          width={1024}
          height={1280}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/90 via-foreground/50 to-foreground/20" />
        <div className="mx-auto w-full max-w-6xl px-5 pb-10 pt-16 sm:px-6">
          <Link
            to="/trips"
            className="inline-flex items-center gap-1.5 text-xs text-primary-foreground/80 hover:text-primary-foreground"
          >
            <ArrowLeft className="size-3.5" /> All trips
          </Link>
          <Badge className="mt-4 bg-background/90 capitalize text-foreground hover:bg-background">
            {tripStatus(trip)} · {trip.type}
          </Badge>
          <h1 className="animate-fade-up mt-3 max-w-2xl font-display text-4xl leading-tight text-primary-foreground md:text-6xl">
            {trip.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-primary-foreground/85">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" /> {trip.location}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" /> {trip.startDate} → {trip.endDate}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="size-4" /> {trip.groupSize} travellers
            </span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="secondary">
              <Link to="/plan">Edit itinerary</Link>
            </Button>
            <Button
              variant="outline"
              className="border-primary-foreground/40 bg-background/10 text-primary-foreground hover:bg-background/20 hover:text-primary-foreground"
              onClick={() => {
                const url = `${window.location.origin}/trips/${trip.id}`;
                navigator.clipboard?.writeText(url);
                toast.success("Recap link copied");
              }}
            >
              <Share2 className="mr-2 size-4" /> Share recap
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl">Route</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {stops.length} stops · {totalKm.toFixed(0)} km total · ~{travelTime(totalKm)} moving
            </p>
            <div className="mt-4">
              <MapPanel stops={stops} center={[trip.lat, trip.lng]} zoom={8} />
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Day by day</h2>
            <ol className="mt-4 space-y-4">
              {trip.days.map((day, i) => (
                <li key={day.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full trail-gradient font-display text-xs text-primary-foreground">
                      {i + 1}
                    </span>
                    <h3 className="font-display text-lg">{day.label}</h3>
                  </div>
                  <ul className="mt-3 space-y-1.5 pl-9 text-sm">
                    {day.stops.length ? (
                      day.stops.map((s) => (
                        <li key={s.id} className="flex items-center gap-2">
                          <span className="size-1.5 rounded-full bg-accent" />
                          {s.name}
                          <span className="text-xs capitalize text-muted-foreground">{s.kind}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-muted-foreground">Rest / open day</li>
                    )}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="flex items-center gap-2 font-display text-2xl">
              <Sparkles className="size-5 text-accent" /> Journal
            </h2>
            <form
              className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                updateTrip(trip.id, (t) => ({
                  journal: [
                    { id: newId(), dayLabel, highlight: highlight.trim(), text: text.trim() },
                    ...t.journal,
                  ],
                }));
                setText("");
                setHighlight("");
                toast.success("Entry saved");
              }}
            >
              <div className="flex gap-2">
                <Input
                  value={dayLabel}
                  onChange={(e) => setDayLabel(e.target.value)}
                  placeholder="Day"
                  className="w-28"
                />
                <Input
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                  placeholder="Highlight of the day"
                />
              </div>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What happened out there?"
                rows={3}
              />
              <Button type="submit" size="sm">
                Add entry
              </Button>
            </form>

            <div className="mt-5 space-y-4">
              {trip.journal.length ? (
                trip.journal.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-2xl border-l-2 border-accent bg-secondary/40 p-4"
                  >
                    <p className="eyebrow text-accent">{entry.dayLabel}</p>
                    {entry.highlight && (
                      <h3 className="mt-1 font-display text-lg">{entry.highlight}</h3>
                    )}
                    <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                      {entry.text}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No entries yet. Log the first night and it lives here forever.
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl">
              <Wallet className="size-4 text-accent" /> Budget
            </h2>
            <p className="mt-1 font-display text-3xl">${total.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">per person</p>
            <div className="mt-4 h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10 }}
                    stroke="var(--color-muted-foreground)"
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl">
              <Backpack className="size-4 text-accent" /> Packing
              <span className="ml-auto text-xs text-muted-foreground">
                {packed}/{trip.packing.length}
              </span>
            </h2>
            <ul className="mt-3 space-y-1.5">
              {trip.packing.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <Checkbox
                    checked={item.done}
                    onCheckedChange={() =>
                      updateTrip(trip.id, (t) => ({
                        packing: t.packing.map((p) =>
                          p.id === item.id ? { ...p, done: !p.done } : p,
                        ),
                      }))
                    }
                  />
                  <span
                    className={`text-sm ${item.done ? "text-muted-foreground line-through" : ""}`}
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-xl">Notes</h2>
            <Textarea
              value={trip.notes}
              onChange={(e) => updateTrip(trip.id, { notes: e.target.value })}
              placeholder="Permits, bus times, the guy with the boat…"
              rows={5}
              className="mt-3"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
