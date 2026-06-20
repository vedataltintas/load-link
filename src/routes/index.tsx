import { createFileRoute, Link } from "@tanstack/react-router";
import { Truck, Package, MapPin, Zap, ShieldCheck, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "elogiai — Yük & Taşıyıcı Buluşma Platformu" },
      { name: "description", content: "Türkiye'nin lojistik platformu. Yükünüzü dakikalar içinde uygun taşıyıcıyla buluşturun." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <>
      <section className="gradient-hero relative overflow-hidden text-brand-foreground">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur">
              <Zap className="h-3.5 w-3.5" /> Gerçek zamanlı teklif sistemi
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight md:text-6xl">
              Yükünüzü en uygun taşıyıcıyla <span className="text-accent">dakikalar</span> içinde buluşturun
            </h1>
            <p className="mt-6 text-lg text-white/80 md:text-xl">
              elogiai, yük sahipleri ile taşıyıcıları gerçek zamanlı teklif ve canlı konum takibiyle aynı platformda birleştirir.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" variant="hero" asChild>
                <Link to="/auth">Hemen Başla</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" asChild>
                <Link to="/talepler">İlanları Gör</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto grid gap-6 px-4 py-20 md:grid-cols-3">
        {[
          { icon: Package, title: "Kolay Yük İlanı", desc: "Yük bilgilerinizi girin, araç tipini seçin ve ilanınızı saniyeler içinde yayınlayın." },
          { icon: MessageSquare, title: "Çoklu Teklif", desc: "Birden fazla taşıyıcıdan teklif alın, en uygun fiyatı seçin." },
          { icon: MapPin, title: "Canlı Takip", desc: "Yükünüzün konumunu harita üzerinden gerçek zamanlı izleyin." },
        ].map((f) => (
          <div key={f.title} className="shadow-card rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-brand">
            <div className="gradient-brand mb-4 flex h-12 w-12 items-center justify-center rounded-lg shadow-brand">
              <f.icon className="h-6 w-6 text-brand-foreground" />
            </div>
            <h3 className="text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
          </div>
        ))}
      </section>

      <section className="bg-secondary py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold md:text-4xl">Nasıl Çalışır?</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
              <div className="mb-4 flex items-center gap-3">
                <Package className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-bold">Müşteri</h3>
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li>1. Kayıt olun ve "Müşteri" rolünü seçin</li>
                <li>2. Yük bilgilerinizi (ölçü, ağırlık, araç tipi) girin</li>
                <li>3. Gelen teklifleri inceleyin ve en uygun olanı kabul edin</li>
                <li>4. Aracınızı canlı olarak takip edin</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
              <div className="mb-4 flex items-center gap-3">
                <Truck className="h-6 w-6 text-primary" />
                <h3 className="text-xl font-bold">Taşıyıcı</h3>
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li>1. Kayıt olun ve "Taşıyıcı" rolünü seçin</li>
                <li>2. Açık talepleri filtreleyerek inceleyin</li>
                <li>3. Uygun ilana teklif verin</li>
                <li>4. Kabul edilen işte canlı konum paylaşın</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
        <h2 className="mt-4 text-3xl font-bold">Güvenli ve Şeffaf</h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Tüm işlemler güvenli altyapımız üzerinden yürütülür. Teklifler, ödemeler ve konum verileri korunur.
        </p>
      </section>
    </>
  );
}
