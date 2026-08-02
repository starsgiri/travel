import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  ADVENTURES,
  PACKING_TEMPLATES,
  type Adventure,
  type AdventureType,
} from "./data";

export type Stop = {
  id: string;
  name: string;
  kind: string;
  lat: number;
  lng: number;
  note?: string;
};

export type Day = { id: string; label: string; stops: Stop[] };

export type JournalEntry = { id: string; dayLabel: string; text: string; highlight: string };

export type PackItem = { id: string; label: string; done: boolean };

export type Budget = { transport: number; stay: number; food: number; activities: number };

export type Trip = {
  id: string;
  title: string;
  location: string;
  type: AdventureType;
  image: string;
  startDate: string;
  endDate: string;
  groupSize: number;
  lat: number;
  lng: number;
  days: Day[];
  budget: Budget;
  packing: PackItem[];
  journal: JournalEntry[];
  notes: string;
  fromAdventure?: string | undefined;
};

export type Profile = {
  name: string;
  handle: string;
  bio: string;
  homeBase: string;
  fitness: "casual" | "active" | "athletic";
  preferredTypes: AdventureType[];
  budgetPerDay: number;
  groupSize: number;
};

const uid = () => Math.random().toString(36).slice(2, 9);

function seedTrip(adv: Adventure, dayCount: number, offsetDays: number): Trip {
  const start = new Date();
  start.setDate(start.getDate() + offsetDays);
  const end = new Date(start);
  end.setDate(end.getDate() + dayCount - 1);
  const spread = 0.12;
  return {
    id: uid(),
    title: adv.title,
    location: adv.location,
    type: adv.type,
    image: adv.image,
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
    groupSize: 2,
    lat: adv.lat,
    lng: adv.lng,
    days: Array.from({ length: dayCount }, (_, i) => ({
      id: uid(),
      label: `Day ${i + 1}`,
      stops:
        i === 0
          ? [
              {
                id: uid(),
                name: `${adv.location.split(",")[0] ?? adv.location} trailhead`,
                kind: "trail",
                lat: adv.lat,
                lng: adv.lng,
              },
              {
                id: uid(),
                name: "First night basecamp",
                kind: "camp",
                lat: adv.lat + spread,
                lng: adv.lng + spread,
              },
            ]
          : i === 1
            ? [
                {
                  id: uid(),
                  name: "Ridge viewpoint",
                  kind: "viewpoint",
                  lat: adv.lat + spread * 2,
                  lng: adv.lng - spread,
                },
              ]
            : [],
    })),
    budget: {
      transport: Math.round(adv.budget * 0.35),
      stay: Math.round(adv.budget * 0.28),
      food: Math.round(adv.budget * 0.2),
      activities: Math.round(adv.budget * 0.17),
    },
    packing: PACKING_TEMPLATES[adv.type].map((label) => ({ id: uid(), label, done: false })),
    journal: [],
    notes: "",
    fromAdventure: adv.id,
  };
}

type Store = {
  trips: Trip[];
  saved: string[];
  profile: Profile;
  activeTripId: string | null;
  setActiveTripId: (id: string | null) => void;
  createTrip: (adv: Adventure, dayCount?: number) => Trip;
  createBlankTrip: (title: string, location: string, type: AdventureType) => Trip;
  updateTrip: (id: string, patch: Partial<Trip> | ((t: Trip) => Partial<Trip>)) => void;
  deleteTrip: (id: string) => void;
  toggleSaved: (advId: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
};

const KEY = "wandrly.v1";

const DEFAULT_PROFILE: Profile = {
  name: "Ada Wilder",
  handle: "@adawilder",
  bio: "Ridge-lines over resorts. Currently chasing shoulder-season light.",
  homeBase: "Lisbon, Portugal",
  fitness: "active",
  preferredTypes: ["hiking", "offbeat"],
  budgetPerDay: 120,
  groupSize: 2,
};

const StoreContext = createContext<Store | null>(null);

export function TripsProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setTrips(parsed.trips ?? []);
        setSaved(parsed.saved ?? []);
        setProfile({ ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) });
        setActiveTripId(parsed.activeTripId ?? parsed.trips?.[0]?.id ?? null);
      } else {
        const seeded = [
          seedTrip(ADVENTURES[2]!, 5, 21),
          seedTrip(ADVENTURES[5]!, 4, -40),
        ];
        setTrips(seeded);
        setSaved([ADVENTURES[1]!.id, ADVENTURES[6]!.id]);
        setActiveTripId(seeded[0]!.id);
      }
    } catch {
      /* ignore corrupted storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(KEY, JSON.stringify({ trips, saved, profile, activeTripId }));
  }, [trips, saved, profile, activeTripId, hydrated]);

  const createTrip = useCallback((adv: Adventure, dayCount?: number) => {
    const trip = seedTrip(adv, dayCount ?? Math.min(adv.days, 7), 14);
    setTrips((prev) => [trip, ...prev]);
    setActiveTripId(trip.id);
    return trip;
  }, []);

  const createBlankTrip = useCallback((title: string, location: string, type: AdventureType) => {
    const base = ADVENTURES.find((a) => a.type === type) ?? ADVENTURES[0]!;
    const trip = {
      ...seedTrip(base, 3, 30),
      id: uid(),
      title,
      location,
      type,
      days: [
        { id: uid(), label: "Day 1", stops: [] },
        { id: uid(), label: "Day 2", stops: [] },
      ],
      journal: [],
      fromAdventure: undefined,
    } satisfies Trip;
    setTrips((prev) => [trip, ...prev]);
    setActiveTripId(trip.id);
    return trip;
  }, []);

  const updateTrip = useCallback<Store["updateTrip"]>((id, patch) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...(typeof patch === "function" ? patch(t) : patch) } : t)),
    );
  }, []);

  const deleteTrip = useCallback((id: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== id));
    setActiveTripId((cur) => (cur === id ? null : cur));
  }, []);

  const toggleSaved = useCallback((advId: string) => {
    setSaved((prev) => (prev.includes(advId) ? prev.filter((x) => x !== advId) : [advId, ...prev]));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo<Store>(
    () => ({
      trips,
      saved,
      profile,
      activeTripId,
      setActiveTripId,
      createTrip,
      createBlankTrip,
      updateTrip,
      deleteTrip,
      toggleSaved,
      updateProfile,
    }),
    [
      trips,
      saved,
      profile,
      activeTripId,
      createTrip,
      createBlankTrip,
      updateTrip,
      deleteTrip,
      toggleSaved,
      updateProfile,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useTrips() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useTrips must be used inside TripsProvider");
  return ctx;
}

export function tripStatus(trip: Trip): "upcoming" | "ongoing" | "past" {
  const today = new Date().toISOString().slice(0, 10);
  if (trip.endDate < today) return "past";
  if (trip.startDate > today) return "upcoming";
  return "ongoing";
}

export function budgetTotal(b: Budget) {
  return b.transport + b.stay + b.food + b.activities;
}

export const newId = uid;
