import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, PlusCircle, Truck, MapPin, FileBox } from "lucide-react";

export const Route = createFileRoute("/_authenticated/panel")({
  head: () => ({ meta: [{ title: "Panel — elogiai" }] }),
  component: Panel,
});

function Panel() {
  const { user, role, fullName } = useAuth();
  const [stats, setStats] = useState({ ilan: 0, teklif: 0, aktif: 0 });

  useEffect(() => {
    if (!user) return;
    (async () => {
      if (role === "musteri") {
        const { count: ilan } = await supabase.from("load_requests").select("id", { count: "exact", head: true }).eq("customer_id", user.id);
        const { count: aktif } = await supabase.from("load_requests").select("id", { count: "exact", head: true }).eq("customer_id", user.id).in("status", ["assigned", "in_transit"]);
        setStats({ ilan: ilan ?? 0, teklif: 0, aktif: aktif ?? 0 });
      } else if (role === "tasiyici") {
        const { count: teklif } = await supabase.from("offers").select("id", { count: "exact", head: true }).eq("carrier_id", user.id);
        const { count: aktif } = await supabase.from("load_requests").select("id", { count: "exact", head: true }).eq("assigned_carrier_id", user.id).in("status", ["assigned", "in_transit"]);
        setStats({ ilan: 0, teklif: teklif ?? 0, aktif: aktif ?? 0 });
      }
    })();
  }, [user, role]);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Hoş geldiniz, {fullName || user?.email} 👋</h1>
        <p className="mt-1 text-muted-foreground">
          {role === "musteri" ? "Müşteri panelindesiniz" : role === "tasiyici" ? "Taşıyıcı panelindesiniz" : "Panel"}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {role === "musteri" && (
          <>
            <StatCard icon={FileBox} label="Toplam İlanım" value={stats.ilan} />
            <StatCard icon={Truck} label="Aktif Taşıma" value={stats.aktif} />
            <StatCard icon={Package} label="Hızlı İşlem" action={<Button variant="hero" size="sm" asChild><Link to="/yeni-ilan"><PlusCircle className="h-4 w-4" /> Yük Oluştur</Link></Button>} />
          </>
        )}
        {role === "tasiyici" && (
          <>
            <StatCard icon={FileBox} label="Verdiğim Teklifler" value={stats.teklif} />
            <StatCard icon={Truck} label="Aktif İşim" value={stats.aktif} />
            <StatCard icon={MapPin} label="Hızlı İşlem" action={<Button variant="hero" size="sm" asChild><Link to="/talepler"><Package className="h-4 w-4" /> Talepleri Gör</Link></Button>} />
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, action }: { icon: React.ElementType; label: string; value?: number; action?: React.ReactNode }) {
  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="h-5 w-5 text-primary" />
      </CardHeader>
      <CardContent>
        {value !== undefined ? <div className="text-3xl font-bold">{value}</div> : action}
      </CardContent>
    </Card>
  );
}
