import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, Clock, Gauge, Sparkles, Wallet } from "lucide-react";

import type { Adventure } from "@/lib/data";
import { useTrips } from "@/lib/trips";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdventureMeta({ adv }: { adv: Adventure }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <Clock className="size-3.5" /> {adv.days} days
      </span>
      <span className="flex items-center gap-1.5">
        <Gauge className="size-3.5" /> {adv.difficulty}
      </span>
      <span className="flex items-center gap-1.5">
        <Wallet className="size-3.5" /> ${adv.budget}
      </span>
    </div>
  );
}

export function AdventureCard({ adv }: { adv: Adventure }) {
  const { saved, toggleSaved, createTrip } = useTrips();
  const navigate = useNavigate();
  const isSaved = saved.includes(adv.id);

  return (
    <article className="card-lift group overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={adv.image}
          alt={adv.title}
          loading="lazy"
          width={1024}
          height={1280}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-background/90 text-foreground capitalize hover:bg-background">
            {adv.type}
          </Badge>
          {adv.hiddenGem && (
            <Badge className="bg-accent text-accent-foreground hover:bg-accent">
              <Sparkles className="mr-1 size-3" /> Hidden gem
            </Badge>
          )}
        </div>
        <button
          onClick={() => toggleSaved(adv.id)}
          aria-label={isSaved ? "Remove bookmark" : "Save adventure"}
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 transition-transform hover:scale-110"
        >
          <Bookmark className={cn("size-4", isSaved && "fill-accent text-accent")} />
        </button>
        <div className="absolute inset-x-4 bottom-3">
          <p className="eyebrow text-primary-foreground/80">{adv.location}</p>
          <h3 className="font-display text-lg leading-tight text-primary-foreground">
            {adv.title}
          </h3>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">{adv.blurb}</p>
        <AdventureMeta adv={adv} />
        <div className="flex gap-2 pt-1">
          <Button
            size="sm"
            className="flex-1"
            onClick={() => {
              createTrip(adv);
              navigate({ to: "/plan" });
            }}
          >
            Plan this
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to="/explore">Similar</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
