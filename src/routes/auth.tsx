import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Truck, Package, Mail, Shield as ShieldIcon } from "lucide-react";

const authSearchSchema = z.object({
  mode: z.enum(["login", "register"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: authSearchSchema,
  head: () => ({
    meta: [
      { title: "Giriş & Kayıt — elogiai" },
      { name: "description", content: "elogiai hesabınıza giriş yapın veya yeni hesap oluşturun." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const search = Route.useSearch();
  const [tab, setTab] = useState<"login" | "register">(search.mode === "register" ? "register" : "login");

  useEffect(() => {
    if (!loading && user) navigate({ to: "/panel" });
  }, [user, loading, navigate]);

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-card">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">elogiai Hesabı</CardTitle>
          <CardDescription>Yüklerinizi taşıtın ya da yük taşıyın</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "register")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Giriş</TabsTrigger>
              <TabsTrigger value="register">Kayıt Ol</TabsTrigger>
            </TabsList>
            <TabsContent value="login"><LoginForm /></TabsContent>
            <TabsContent value="register"><RegisterForm /></TabsContent>
          </Tabs>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            <span>veya</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button variant="outline" className="w-full" onClick={async () => {
            const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/panel" });
            if (result.error) toast.error("Google ile giriş başarısız");
          }}>
            <Mail className="h-4 w-4" /> Google ile devam et
          </Button>

          {tab === "register" && (
            <Button variant="secondary" className="mt-3 w-full" asChild>
              <Link to="/auth/admin">
                <ShieldIcon className="h-4 w-4" /> Admin olarak kayıt ol
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Giriş başarılı");
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">E-posta</Label>
        <Input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-pass">Şifre</Label>
        <Input id="login-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" variant="hero" className="w-full" disabled={busy}>
        {busy ? "Giriş yapılıyor..." : "Giriş Yap"}
      </Button>
    </form>
  );
}

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Ad soyad en az 2 karakter").max(100),
  email: z.string().trim().email("Geçersiz e-posta").max(255),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(6, "Şifre en az 6 karakter").max(72),
  role: z.enum(["musteri", "tasiyici", "admin"]),
  department: z.enum(["muhasebe", "yazilim", "mudur"]).optional(),
});

function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"musteri" | "tasiyici" | "admin">("musteri");
  const [department, setDepartment] = useState<"muhasebe" | "yazilim" | "mudur">("muhasebe");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = registerSchema.safeParse({
      fullName, email, phone, password, role,
      department: role === "admin" ? department : undefined,
    });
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
        data: {
          full_name: fullName,
          phone,
          role,
          department: role === "admin" ? department : null,
        },
      },
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Hesabınız oluşturuldu! Giriş yapılıyor...");
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div className="space-y-2">
        <Label>Rol Seçin</Label>
        <RadioGroup value={role} onValueChange={(v) => setRole(v as "musteri" | "tasiyici" | "admin")} className="grid grid-cols-3 gap-2">
          <label className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 p-2 transition ${role === "musteri" ? "border-primary bg-primary/5" : "border-border"}`}>
            <RadioGroupItem value="musteri" id="r-musteri" />
            <Package className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Müşteri</span>
          </label>
          <label className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 p-2 transition ${role === "tasiyici" ? "border-primary bg-primary/5" : "border-border"}`}>
            <RadioGroupItem value="tasiyici" id="r-tasiyici" />
            <Truck className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Taşıyıcı</span>
          </label>
          <label className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 p-2 transition ${role === "admin" ? "border-primary bg-primary/5" : "border-border"}`}>
            <RadioGroupItem value="admin" id="r-admin" />
            <ShieldIcon className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Admin</span>
          </label>
        </RadioGroup>
        {role === "admin" && (
          <div className="space-y-2 rounded-md border border-dashed border-primary/40 bg-primary/5 p-3">
            <Label className="text-xs">Departman</Label>
            <RadioGroup value={department} onValueChange={(v) => setDepartment(v as "muhasebe" | "yazilim" | "mudur")} className="grid grid-cols-3 gap-2">
              {([
                { v: "muhasebe", l: "Muhasebe" },
                { v: "yazilim", l: "Yazılım" },
                { v: "mudur", l: "Müdür" },
              ] as const).map((d) => (
                <label key={d.v} className={`flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1.5 text-sm ${department === d.v ? "border-primary bg-background" : "border-border"}`}>
                  <RadioGroupItem value={d.v} id={`d-${d.v}`} />
                  {d.l}
                </label>
              ))}
            </RadioGroup>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-name">Ad Soyad</Label>
        <Input id="reg-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-email">E-posta</Label>
        <Input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-phone">Telefon (opsiyonel)</Label>
        <Input id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-pass">Şifre</Label>
        <Input id="reg-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} />
      </div>
      <Button type="submit" variant="hero" className="w-full" disabled={busy}>
        {busy ? "Oluşturuluyor..." : "Hesap Oluştur"}
      </Button>
    </form>
  );
}
