import { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type MapStop = { id: string; name: string; lat: number; lng: number; kind?: string };

export default function RouteMap({
  stops,
  center,
  zoom = 9,
}: {
  stops: MapStop[];
  center: [number, number];
  zoom?: number;
}) {
  const line = stops.map((s) => [s.lat, s.lng] as [number, number]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={false}
      className="h-full w-full"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {line.length > 1 && (
        <>
          <Polyline
            positions={line}
            pathOptions={{ color: "oklch(0.245 0.028 60)", weight: 7, opacity: 0.18 }}
          />
          <Polyline
            positions={line}
            pathOptions={{
              color: "oklch(0.615 0.164 45)",
              weight: 3.5,
              dashArray: "10 12",
              className: "animate-draw",
            }}
          />
        </>
      )}
      {stops.map((s, i) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={9}
          pathOptions={{
            color: "oklch(0.99 0.008 88)",
            weight: 2.5,
            fillColor: "oklch(0.385 0.075 155)",
            fillOpacity: 1,
          }}
        >
          <Tooltip direction="top" offset={[0, -8]}>
            <span className="font-medium">
              {i + 1}. {s.name}
            </span>
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
