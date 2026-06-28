import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type CarrierLocation = {
  carrier_id: string;
  full_name: string;
  company_name: string | null;
  latitude: number;
  longitude: number;
  speed_kmh: number | null;
  heading: number | null;
  updated_at: string;
};

export const listCarrierLocations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CarrierLocation[]> => {
    const { data, error } = await context.supabase
      .from("live_locations")
      .select("carrier_id, latitude, longitude, speed_kmh, heading, updated_at");
    if (error) throw error;
    const ids = (data ?? []).map((l) => l.carrier_id);
    if (ids.length === 0) return [];
    const { data: profiles } = await context.supabase
      .from("profiles")
      .select("id, full_name, company_name")
      .in("id", ids);
    const map = new Map((profiles ?? []).map((p) => [p.id, p]));
    return (data ?? []).map((l) => ({
      carrier_id: l.carrier_id,
      full_name: map.get(l.carrier_id)?.full_name ?? "Taşıyıcı",
      company_name: map.get(l.carrier_id)?.company_name ?? null,
      latitude: Number(l.latitude),
      longitude: Number(l.longitude),
      speed_kmh: l.speed_kmh,
      heading: l.heading,
      updated_at: l.updated_at,
    }));
  });
