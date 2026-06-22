import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Shield, Briefcase, Calculator, Code2, Megaphone, TrendingUp, ArrowLeft, Check } from "lucide-react";
import { departmentScopes } from "@/lib/admin-permissions";

export const Route = createFileRoute("/auth/admin")({
  head: () => ({
    meta: [
      { title: "Admin Kayıt — elogiai" },
      { name: "description", content: "elogiai admin hesabı oluşturun." },
    ],
  }),
  component: AdminRegisterPage,
});

const departments = [
  { v: "mudur", l: "Müdür", icon: Briefcase, color: "text-amber-600" },
  { v: "muhasebe", l: "Muhasebe", icon: Calculator, color: "text-emerald-600" },
  { v: "yazilim", l: "Yazılım", icon: Code2, color: "text-blue-600" },
  { v: "pazarlama", l: "Pazarlama", icon: Megaphone, color: "text-pink-600" },
  { v: "satis", l: "Satış", icon: TrendingUp, color: "text-orange-600" },
] as const;

type Department = typeof departments[number]["v"];

const schema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(6).max(72),
  department: z.enum(["mudur", "muhasebe", "yazilim", "pazarlama", "satis"]),
});

function AdminRegisterPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState<Department | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/panel" });
  }, [user, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ fullName, email, phone, password, department });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Lütfen bir departman seçin");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/panel`,
        data: { full_name: fullName, phone, role: "admin", department: parsed.data.department },
      },
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Admin hesabı oluşturuldu!");
  };

  const selectedScope = department ? departmentScopes[department] : null;

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-3xl shadow-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Admin Kayıt</CardTitle>
          <CardDescription>Departmanınızı seçin ve hesap bilgilerinizi girin</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-semibold">Departman / Ünvan</Label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {departments.map((d) => {
                  const Icon = d.icon;
                  const active = department === d.v;
                  const scope = departmentScopes[d.v];
                  return (
                    <button
                      type="button"
                      key={d.v}
                      onClick={() => setDepartment(d.v)}
                      className={`group flex h-full flex-col gap-2 rounded-xl border-2 p-4 text-left transition ${
                        active
                          ? "border-primary bg-primary/5 shadow-brand"
                          : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-background ${d.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        {active && <Check className="h-4 w-4 text-primary" />}
                      </div>
                      <div className="text-base font-semibold">{d.l}</div>
                      <div className="text-xs font-medium text-muted-foreground">{scope.title}</div>
                      <ul className="mt-1 space-y-1">
                        {scope.items.map((it) => (
                          <li key={it} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-current" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
              {selectedScope && (
                <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
                  Seçilen yetki alanı: <span className="font-semibold">{selectedScope.title}</span>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="a-name">Ad Soyad</Label>
                <Input id="a-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-email">E-posta</Label>
                <Input id="a-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-phone">Telefon (opsiyonel)</Label>
                <Input id="a-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-pass">Şifre</Label>
                <Input id="a-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} />
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="submit" variant="hero" className="flex-1" disabled={busy || !department}>
                {busy ? "Oluşturuluyor..." : "Admin Hesabı Oluştur"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link to="/auth" search={{ mode: "register" }}>
                  <ArrowLeft className="h-4 w-4" /> Geri
                </Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
