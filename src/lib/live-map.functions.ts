import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type CarrierVehicle = {
  plate: string | null;
  brand: string | null;
  model: string | null;
  vehicle_type: string | null;
  capacity_kg: number | null;
};

export type CarrierActiveJob = {
  request_id: string;
  title: string;
  pickup_address: string;
  delivery_address: string;
  status: string;
};

export type CarrierLocation = {
  carrier_id: string;
  full_name: string;
  company_name: string | null;
  phone: string | null;
  city: string | null;
  latitude: number;
  longitude: number;
  speed_kmh: number | null;
  heading: number | null;
  updated_at: string;
  vehicle: CarrierVehicle | null;
  active_job: CarrierActiveJob | null;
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

    const [{ data: profiles }, { data: vehicles }, { data: jobs }] = await Promise.all([
      context.supabase
        .from("profiles")
        .select("id, full_name, company_name, phone, city")
        .in("id", ids),
      context.supabase
        .from("vehicles")
        .select("carrier_id, plate, brand, model, vehicle_type, capacity_kg")
        .in("carrier_id", ids),
      context.supabase
        .from("load_requests")
        .select("id, title, pickup_address, delivery_address, status, assigned_carrier_id")
        .in("assigned_carrier_id", ids)
        .in("status", ["assigned", "in_transit"]),
    ]);

    const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    const vehicleMap = new Map<string, CarrierVehicle>();
    (vehicles ?? []).forEach((v) => {
      if (!vehicleMap.has(v.carrier_id)) {
        vehicleMap.set(v.carrier_id, {
          plate: v.plate ?? null,
          brand: v.brand ?? null,
          model: v.model ?? null,
          vehicle_type: v.vehicle_type ?? null,
          capacity_kg: v.capacity_kg ?? null,
        });
      }
    });
    const jobMap = new Map<string, CarrierActiveJob>();
    (jobs ?? []).forEach((j) => {
      if (j.assigned_carrier_id && !jobMap.has(j.assigned_carrier_id)) {
        jobMap.set(j.assigned_carrier_id, {
          request_id: j.id,
          title: j.title,
          pickup_address: j.pickup_address,
          delivery_address: j.delivery_address,
          status: j.status,
        });
      }
    });

    return (data ?? []).map((l) => {
      const p = profileMap.get(l.carrier_id);
      return {
        carrier_id: l.carrier_id,
        full_name: (p as { full_name?: string } | undefined)?.full_name ?? "Taşıyıcı",
        company_name: (p as { company_name?: string } | undefined)?.company_name ?? null,
        phone: (p as { phone?: string } | undefined)?.phone ?? null,
        city: (p as { city?: string } | undefined)?.city ?? null,
        latitude: Number(l.latitude),
        longitude: Number(l.longitude),
        speed_kmh: l.speed_kmh,
        heading: l.heading,
        updated_at: l.updated_at,
        vehicle: vehicleMap.get(l.carrier_id) ?? null,
        active_job: jobMap.get(l.carrier_id) ?? null,
      };
    });
  });
