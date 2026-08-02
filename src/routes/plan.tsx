import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Backpack,
  GripVertical,
  MapPin,
  Plus,
  Trash2,
  Wallet,
  Waypoints,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RTooltip } from "recharts";
import { toast } from "sonner";

import { POIS, haversineKm, travelTime, type Poi } from "@/lib/data";
import { budgetTotal, newId, useTrips, type Budget, type Stop, type Trip } from "@/lib/trips";
import { MapPanel } from "@/components/MapPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "Trip planner — Wandrly" },
      {
        name: "description",
        content:
          "Drag stops into days, see the route on the map with distances, generate a packing list and split the budget.",
      },
      { property: "og:title", content: "Trip planner — Wandrly" },
      {
        property: "og:description",
        content: "A day-by-day route builder with map, packing list and budget breakdown.",
      },
    ],
  }),
  component: Planner,
});

const BUDGET_KEYS: (keyof Budget)[] = ["transport", "stay", "food", "activities"];
const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
];

function suggestions(trip: Trip): Poi[] {
  const base = trip.fromAdventure ? POIS[trip.fromAdventure] : undefined;
  if (base) return base;
  return (POIS["default"] ?? []).map((p) => ({
    ...p,
    lat: trip.lat + p.lat,
    lng: trip.lng + p.lng,
  }));
}

function Planner() {
  const { trips, activeTripId, setActiveTripId, updateTrip, createBlankTrip } = useTrips();
  const [dragging, setDragging] = useState<{ dayId: string; stopId: string } | null>(null);
  const [overDay, setOverDay] = useState<string | null>(null);

  const trip = trips.find((t) => t.id === activeTripId) ?? trips[0];

  const flatStops = useMemo(() => (trip ? trip.days.flatMap((d) => d.stops) : []), [trip]);

  if (!trip) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <Waypoints className="mx-auto size-8 text-accent" />
        <h1 className="mt-4 font-display text-3xl">No trip on the board yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Start from an adventure in the discovery deck, or open a blank route.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link to="/explore">Browse adventures</Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => createBlankTrip("Untitled route", "Somewhere wild", "hiking")}
          >
            Blank route
          </Button>
        </div>
      </div>
    );
  }

  function moveStop(toDayId: string, beforeStopId?: string) {
    if (!dragging || !trip) return;
    const { dayId: fromDayId, stopId } = dragging;
    const moved = trip.days.find((d) => d.id === fromDayId)?.stops.find((s) => s.id === stopId);
    if (!moved) return;
    updateTrip(trip.id, (t) => ({
      days: t.days.map((d) => {
        let stops = d.stops.filter((s) => s.id !== stopId);
        if (d.id === toDayId) {
          const idx = beforeStopId ? stops.findIndex((s) => s.id === beforeStopId) : -1;
          if (idx >= 0) stops = [...stops.slice(0, idx), moved, ...stops.slice(idx)];
          else stops = [...stops, moved];
        }
        return { ...d, stops };
      }),
    }));
    setDragging(null);
    setOverDay(null);
  }

  const tripId = trip.id;

  function addStop(dayId: string, stop: Omit<Stop, "id">) {
    updateTrip(tripId, (t) => ({
      days: t.days.map((d) =>
        d.id === dayId ? { ...d, stops: [...d.stops, { ...stop, id: newId() }] } : d,
      ),
    }));
  }

  function removeStop(dayId: string, stopId: string) {
    updateTrip(tripId, (t) => ({
      days: t.days.map((d) =>
        d.id === dayId ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d,
      ),
    }));
  }

  const total = budgetTotal(trip.budget);
  const chartData = BUDGET_KEYS.map((k) => ({ name: k, value: trip.budget[k] }));
  const pois = suggestions(trip);
  const lastDayId = trip.days[trip.days.length - 1]?.id;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-accent">Route builder</p>
          <Input
            value={trip.title}
            onChange={(e) => updateTrip(trip.id, { title: e.target.value })}
            className="mt-2 h-auto border-none bg-transparent px-0 font-display text-3xl shadow-none focus-visible:ring-0 md:text-5xl"
          />
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5" /> {trip.location} · {trip.days.length} days ·{" "}
            {flatStops.length} stops
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={trip.id} onValueChange={(v) => setActiveTripId(v)}>
            <SelectTrigger className="w-[210px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {trips.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button asChild variant="outline">
            <Link to="/trips/$tripId" params={{ tripId: trip.id }}>
              Trip page <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Itinerary */}
        <div className="space-y-4">
          {trip.days.map((day, dayIdx) => {
            const dayStops = day.stops;
            return (
              <div
                key={day.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverDay(day.id);
                }}
                onDragLeave={() => setOverDay((c) => (c === day.id ? null : c))}
                onDrop={() => moveStop(day.id)}
                className={`rounded-2xl border bg-card p-4 transition-colors ${
                  overDay === day.id ? "border-accent bg-accent/5" : "border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full trail-gradient font-display text-xs text-primary-foreground">
                      {dayIdx + 1}
                    </span>
                    <h2 className="font-display text-lg">{day.label}</h2>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {dayStops.length} stop{dayStops.length === 1 ? "" : "s"}
                  </span>
                </div>

                <ul className="mt-3 space-y-2">
                  {dayStops.map((stop, i) => {
                    const prev = i > 0 ? dayStops[i - 1] : undefined;
                    const km = prev ? haversineKm(prev, stop) : null;
                    return (
                      <li key={stop.id}>
                        {km !== null && (
                          <p className="ml-9 py-1 text-[11px] text-muted-foreground">
                            ↓ {km.toFixed(1)} km · ~{travelTime(km)}
                          </p>
                        )}
                        <div
                          draggable
                          onDragStart={() => setDragging({ dayId: day.id, stopId: stop.id })}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.stopPropagation();
                            moveStop(day.id, stop.id);
                          }}
                          className="group flex cursor-grab items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5 active:cursor-grabbing"
                        >
                          <GripVertical className="size-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{stop.name}</p>
                            <p className="text-[11px] capitalize text-muted-foreground">
                              {stop.kind}
                            </p>
                          </div>
                          <button
                            onClick={() => removeStop(day.id, stop.id)}
                            aria-label="Remove stop"
                            className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                  {!dayStops.length && (
                    <li className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                      Drag a stop here, or add one from the suggestions.
                    </li>
                  )}
                </ul>

                <AddStopRow onAdd={(name) => addStop(day.id, { name, kind: "custom", lat: trip.lat + Math.random() * 0.2 - 0.1, lng: trip.lng + Math.random() * 0.2 - 0.1 })} />
              </div>
            );
          })}

          <Button
            variant="outline"
            className="w-full"
            onClick={() =>
              updateTrip(trip.id, (t) => ({
                days: [...t.days, { id: newId(), label: `Day ${t.days.length + 1}`, stops: [] }],
              }))
            }
          >
            <Plus className="mr-2 size-4" /> Add another day
          </Button>
        </div>

        {/* Side rail */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 flex items-center gap-2 font-display text-xl">
              <Waypoints className="size-4 text-accent" /> Route map
            </h2>
            <MapPanel
              stops={flatStops}
              center={[trip.lat, trip.lng]}
              zoom={9}
              className="h-[300px]"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Total route distance:{" "}
              {flatStops
                .reduce(
                  (acc, s, i) => (i === 0 ? 0 : acc + haversineKm(flatStops[i - 1]!, s)),
                  0,
                )
                .toFixed(1)}{" "}
              km
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-xl">Nearby worth adding</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Viewpoints, trails and local eats close to your route.
            </p>
            <ul className="mt-3 space-y-2">
              {pois.map((poi) => (
                <li
                  key={poi.name}
                  className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{poi.name}</p>
                    <p className="text-[11px] capitalize text-muted-foreground">{poi.kind}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (!lastDayId) return;
                      addStop(lastDayId, {
                        name: poi.name,
                        kind: poi.kind,
                        lat: poi.lat,
                        lng: poi.lng,
                      });
                      toast.success(`Added ${poi.name}`);
                    }}
                  >
                    <Plus className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          {/* Budget */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl">
              <Wallet className="size-4 text-accent" /> Budget
            </h2>
            <div className="mt-3 h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <RTooltip
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 12,
                      color: "var(--color-popover-foreground)",
                      textTransform: "capitalize",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {BUDGET_KEYS.map((k, i) => (
                <div key={k} className="flex items-center gap-3">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: CHART_COLORS[i] }}
                  />
                  <span className="flex-1 text-sm capitalize">{k}</span>
                  <Input
                    type="number"
                    value={trip.budget[k]}
                    onChange={(e) =>
                      updateTrip(trip.id, (t) => ({
                        budget: { ...t.budget, [k]: Number(e.target.value) || 0 },
                      }))
                    }
                    className="h-8 w-24 text-right"
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm text-muted-foreground">Per person</span>
              <span className="font-display text-2xl">${total.toLocaleString()}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              ${(total * trip.groupSize).toLocaleString()} for a group of {trip.groupSize}
            </p>
          </div>

          {/* Packing */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="flex items-center gap-2 font-display text-xl">
              <Backpack className="size-4 text-accent" /> Packing list
              <Badge variant="secondary" className="ml-auto capitalize">
                {trip.type}
              </Badge>
            </h2>
            <ul className="mt-3 space-y-1.5">
              {trip.packing.map((item) => (
                <li key={item.id} className="group flex items-center gap-3">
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
                    className={`flex-1 text-sm ${item.done ? "text-muted-foreground line-through" : ""}`}
                  >
                    {item.label}
                  </span>
                  <button
                    aria-label="Remove item"
                    onClick={() =>
                      updateTrip(trip.id, (t) => ({
                        packing: t.packing.filter((p) => p.id !== item.id),
                      }))
                    }
                    className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <AddStopRow
              placeholder="Add gear…"
              onAdd={(label) =>
                updateTrip(trip.id, (t) => ({
                  packing: [...t.packing, { id: newId(), label, done: false }],
                }))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AddStopRow({
  onAdd,
  placeholder = "Add a stop…",
}: {
  onAdd: (value: string) => void;
  placeholder?: string;
}) {
  const [value, setValue] = useState("");
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onAdd(value.trim());
        setValue("");
      }}
    >
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="h-9"
      />
      <Button type="submit" size="sm" variant="secondary" className="h-9">
        <Plus className="size-4" />
      </Button>
    </form>
  );
}
