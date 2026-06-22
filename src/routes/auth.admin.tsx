import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Shield, Briefcase, Calculator, Code2, Megaphone, TrendingUp, ArrowLeft } from "lucide-react";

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
  { v: "mudur", l: "Müdür", icon: Briefcase },
  { v: "muhasebe", l: "Muhasebe", icon: Calculator },
  { v: "yazilim", l: "Yazılım", icon: Code2 },
  { v: "pazarlama", l: "Pazarlama", icon: Megaphone },
  { v: "satis", l: "Satış", icon: TrendingUp },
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
  const [department, setDepartment] = useState<Department>("mudur");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/panel" });
  }, [user, loading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ fullName, email, phone, password, department });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Form geçersiz");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/panel`,
        data: { full_name: fullName, phone, role: "admin", department },
      },
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Admin hesabı oluşturuldu!");
  };

  const currentTitle = departments.find((d) => d.v === department)?.l ?? "";

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Admin Kayıt</CardTitle>
          <CardDescription>
            {currentTitle ? `Departman: ${currentTitle}` : "Departmanınızı seçin"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label>Departman / Ünvan</Label>
              <RadioGroup
                value={department}
                onValueChange={(v) => setDepartment(v as Department)}
                className="grid grid-cols-1 gap-2"
              >
                {departments.map((d) => {
                  const Icon = d.icon;
                  const active = department === d.v;
                  return (
                    <label
                      key={d.v}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 transition ${
                        active ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <RadioGroupItem value={d.v} id={`d-${d.v}`} />
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="text-sm font-semibold">{d.l}</span>
                    </label>
                  );
                })}
              </RadioGroup>
            </div>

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
            <Button type="submit" variant="hero" className="w-full" disabled={busy}>
              {busy ? "Oluşturuluyor..." : "Admin Hesabı Oluştur"}
            </Button>
            <Button type="button" variant="ghost" className="w-full" asChild>
              <Link to="/auth" search={{ mode: "register" }}>
                <ArrowLeft className="h-4 w-4" /> Normal kayıta dön
              </Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
