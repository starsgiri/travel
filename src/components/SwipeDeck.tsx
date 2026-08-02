import { useNavigate } from "@tanstack/react-router";
import { Bookmark, MapPin, RotateCcw, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import type { Adventure } from "@/lib/data";
import { useTrips } from "@/lib/trips";
import { AdventureMeta } from "./AdventureCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SwipeDeck({ deck }: { deck: Adventure[] }) {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const { toggleSaved, createTrip } = useTrips();
  const navigate = useNavigate();

  const visible = deck.slice(index, index + 3);

  function decide(dir: "save" | "skip") {
    const current = deck[index];
    if (!current) return;
    if (dir === "save") {
      toggleSaved(current.id);
      toast.success(`Saved ${current.title}`);
    }
    setDrag(0);
    setIndex((i) => i + 1);
  }

  if (!visible.length) {
    return (
      <div className="flex h-[460px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border bg-card p-8 text-center">
        <Sparkles className="size-8 text-accent" />
        <p className="font-display text-xl">That's the whole deck</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Reshuffle to run through again, or loosen the filters for wilder options.
        </p>
        <Button variant="outline" onClick={() => setIndex(0)}>
          <RotateCcw className="mr-2 size-4" /> Reshuffle
        </Button>
      </div>
    );
  }

  return (
    <div className="select-none">
      <div className="relative h-[500px]">
        {visible
          .map((adv, i) => {
            const top = i === 0;
            return (
              <div
                key={adv.id}
                className="absolute inset-x-0 top-0 overflow-hidden rounded-3xl border border-border bg-card shadow-trail"
                style={{
                  zIndex: 10 - i,
                  transform: top
                    ? `translateX(${drag}px) rotate(${drag / 26}deg)`
                    : `translateY(${i * 14}px) scale(${1 - i * 0.04})`,
                  transition: start === null ? "transform 0.35s cubic-bezier(0.22,1,0.36,1)" : "none",
                  opacity: top ? 1 : 0.85,
                }}
                onPointerDown={top ? (e) => setStart(e.clientX) : undefined}
                onPointerMove={
                  top && start !== null ? (e) => setDrag(e.clientX - start) : undefined
                }
                onPointerUp={
                  top
                    ? () => {
                        setStart(null);
                        if (drag > 110) decide("save");
                        else if (drag < -110) decide("skip");
                        else setDrag(0);
                      }
                    : undefined
                }
                onPointerLeave={top ? () => setStart(null) : undefined}
              >
                <div className="relative h-[320px]">
                  <img
                    src={adv.image}
                    alt={adv.title}
                    loading="lazy"
                    width={1024}
                    height={1280}
                    className="size-full object-cover"
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/15 to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <Badge className="bg-background/90 text-foreground capitalize hover:bg-background">
                      {adv.type}
                    </Badge>
                    {adv.hiddenGem && (
                      <Badge className="bg-accent text-accent-foreground hover:bg-accent">
                        Hidden gem
                      </Badge>
                    )}
                  </div>
                  <div className="absolute inset-x-5 bottom-4">
                    <p className="eyebrow flex items-center gap-1 text-primary-foreground/80">
                      <MapPin className="size-3" /> {adv.location}
                    </p>
                    <h3 className="font-display text-2xl leading-tight text-primary-foreground">
                      {adv.title}
                    </h3>
                  </div>
                  {top && drag !== 0 && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ opacity: Math.min(Math.abs(drag) / 120, 1) }}
                    >
                      <span className="rounded-full bg-background/90 px-5 py-2 font-display text-lg">
                        {drag > 0 ? "Save it" : "Skip"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-sm text-muted-foreground">{adv.blurb}</p>
                  <AdventureMeta adv={adv} />
                </div>
              </div>
            );
          })
          .reverse()}
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="size-12 rounded-full"
          aria-label="Skip"
          onClick={() => decide("skip")}
        >
          <X className="size-5" />
        </Button>
        <Button
          className="h-12 rounded-full px-6"
          onClick={() => {
            const current = deck[index];
            if (!current) return;
            createTrip(current);
            navigate({ to: "/plan" });
          }}
        >
          Plan this route
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-12 rounded-full"
          aria-label="Save"
          onClick={() => decide("save")}
        >
          <Bookmark className="size-5" />
        </Button>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Drag the card — right to save, left to skip.
      </p>
    </div>
  );
}
