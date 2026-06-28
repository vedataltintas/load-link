import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Radio, Truck } from "lucide-react";
import { listCarrierLocations } from "@/lib/live-map.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/canli-harita")({
  head: () => ({ meta: [{ title: "Canlı Taşıyıcı Haritası — Admin" }] }),
  component: LiveMapPage,
});

// Fix default marker icons not loading via bundler
const truckIcon = L.divIcon({
  html: `<div style="background:#1e293b;color:#fff;border-radius:9999px;padding:6px;box-shadow:0 2px 8px rgba(0,0,0,.3);border:2px solid #fff;display:flex;align-items:center;justify-content:center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg></div>`,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function LiveMapPage() {
  const fn = useServerFn(listCarrierLocations);
  const q = useQuery({
    queryKey: ["admin-carrier-locations"],
    queryFn: () => fn(),
    refetchInterval: 10_000,
  });

  // Realtime updates
  useEffect(() => {
    const ch = supabase
      .channel("admin-live-locations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_locations" },
        () => q.refetch(),
      )
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const locations = q.data ?? [];
  const center = useMemo<[number, number]>(() => {
    if (locations.length === 0) return [41.0, 32.0];
    const avgLat = locations.reduce((s, l) => s + l.latitude, 0) / locations.length;
    const avgLng = locations.reduce((s, l) => s + l.longitude, 0) / locations.length;
    return [avgLat, avgLng];
  }, [locations]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Radio className="h-6 w-6 text-primary animate-pulse" /> Canlı Taşıyıcı Haritası
          </h1>
          <p className="text-sm text-muted-foreground">
            Tüm taşıyıcıların güncel konumları – 10 saniyede bir yenilenir, anlık değişiklikler otomatik yansır.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Truck className="h-3 w-3" /> {locations.length} taşıyıcı çevrimiçi
        </Badge>
      </div>

      <Card className="overflow-hidden">
        <div style={{ height: "560px", width: "100%" }}>
          <MapContainer
            key={`${center[0]}-${center[1]}-${locations.length}`}
            center={center}
            zoom={locations.length > 1 ? 4 : 6}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {locations.map((l) => (
              <div key={l.carrier_id}>
                <CircleMarker
                  center={[l.latitude, l.longitude]}
                  radius={18}
                  pathOptions={{ color: "#22c55e", fillColor: "#22c55e", fillOpacity: 0.25, weight: 1 }}
                />
                <Marker position={[l.latitude, l.longitude]} icon={truckIcon}>
                  <Popup>
                    <div className="space-y-1">
                      <div className="font-semibold">{l.full_name}</div>
                      {l.company_name && <div className="text-xs text-muted-foreground">{l.company_name}</div>}
                      <div className="text-xs">
                        {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)}
                      </div>
                      {l.speed_kmh != null && <div className="text-xs">Hız: {Math.round(l.speed_kmh)} km/sa</div>}
                      <div className="text-xs text-muted-foreground">
                        Güncellenme: {new Date(l.updated_at).toLocaleString("tr-TR")}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </div>
            ))}
          </MapContainer>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Taşıyıcı Listesi</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((l) => (
            <div key={l.carrier_id} className="rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="font-medium">{l.full_name}</span>
              </div>
              {l.company_name && <div className="text-xs text-muted-foreground">{l.company_name}</div>}
              <div className="mt-1 text-xs text-muted-foreground">
                {l.latitude.toFixed(3)}, {l.longitude.toFixed(3)}
              </div>
            </div>
          ))}
          {locations.length === 0 && (
            <div className="col-span-full text-center text-sm text-muted-foreground">
              Şu anda çevrimiçi taşıyıcı yok.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
