import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default icon paths
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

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
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const initialCenter: L.LatLngTuple =
      center ?? (markers[0] ? [markers[0].lat, markers[0].lng] : [39.92, 32.85]);
    const map = L.map(ref.current).setView(initialCenter, markers.length ? 7 : 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;
    layer.clearLayers();
    const bounds: L.LatLngTuple[] = [];
    markers.forEach((m) => {
      const marker = L.marker([m.lat, m.lng]);
      if (m.label) marker.bindPopup(m.label);
      marker.addTo(layer);
      bounds.push([m.lat, m.lng]);
    });
    if (bounds.length >= 2) {
      map.fitBounds(bounds, { padding: [40, 40] });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 10);
    }
  }, [markers]);

  return <div ref={ref} className={className ?? "h-[400px] w-full rounded-lg border border-border"} />;
}
