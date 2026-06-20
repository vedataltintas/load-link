interface MarkerInput {
  lat: number;
  lng: number;
  label?: string;
  color?: "blue" | "green" | "orange";
}

export function MapTracker({
  markers,
  center,
  className,
}: {
  markers: MarkerInput[];
  center?: [number, number];
  className?: string;
}) {
  const [lat, lng] = center ?? (markers[0] ? [markers[0].lat, markers[0].lng] : [39.92, 32.85]);
  const delta = markers.length ? 0.18 : 4;
  const bbox = [lng - delta, lat - delta, lng + delta, lat + delta].join(",");
  const marker = markers[0] ? `&marker=${markers[0].lat},${markers[0].lng}` : "";
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik${marker}`;

  return (
    <div className={className ?? "h-[400px] w-full rounded-lg border border-border"}>
      <iframe
        title="Canlı konum haritası"
        src={src}
        className="h-full min-h-[320px] w-full rounded-lg"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
