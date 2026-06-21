import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, Users, Truck, Receipt, Wallet, ShieldAlert, History } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!user) return;
    supabase
      .rpc("has_role", { _user_id: user.id, _role: "admin" })
      .then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  if (isAdmin === null) return <div className="container mx-auto p-8 text-muted-foreground">Yükleniyor...</div>;
  if (!isAdmin)
    return (
      <div className="container mx-auto flex flex-col items-center gap-3 p-12 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" />
        <h1 className="text-2xl font-semibold">Yetkisiz</h1>
        <p className="text-muted-foreground">Bu sayfayı görüntülemek için admin yetkisi gerekir.</p>
      </div>
    );

  const items = [
    { to: "/admin", label: "Genel Bakış", icon: LayoutDashboard, exact: true },
    { to: "/admin/tasiyicilar", label: "Taşıyıcılar", icon: Truck },
    { to: "/admin/musteriler", label: "Müşteriler", icon: Users },
    { to: "/admin/faturalar", label: "Faturalar", icon: Receipt },
    { to: "/admin/kasa", label: "Admin Kasa", icon: Wallet },
    { to: "/admin/denetim", label: "Denetim Logu", icon: History },
  ];

  return (
    <div className="container mx-auto grid gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <aside className="space-y-1">
        <h2 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Admin Paneli</h2>
        {items.map((it) => {
          const active = it.exact ? pathname === it.to : pathname.startsWith(it.to);
          return (
            <Link
              key={it.to}
              to={it.to}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              )}
            >
              <it.icon className="h-4 w-4" /> {it.label}
            </Link>
          );
        })}
      </aside>
      <main className="min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
