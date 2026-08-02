import { lazy, Suspense, useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import type { MapStop } from "./RouteMap";

const RouteMap = lazy(() => import("./RouteMap"));

function MapSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <MapPin className="size-6 animate-pulse text-muted-foreground" />
    </div>
  );
}

export function MapPanel({
  stops,
  center,
  zoom,
  className = "h-[320px] md:h-[440px]",
}: {
  stops: MapStop[];
  center: [number, number];
  zoom?: number;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className={`overflow-hidden rounded-2xl border border-border ${className}`}>
      {mounted ? (
        <Suspense fallback={<MapSkeleton />}>
          <RouteMap stops={stops} center={center} {...(zoom !== undefined ? { zoom } : {})} />
        </Suspense>
      ) : (
        <MapSkeleton />
      )}
    </div>
  );
}
