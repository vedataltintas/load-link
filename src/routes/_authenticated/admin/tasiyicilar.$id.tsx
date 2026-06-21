import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminGetCarrierStats } from "@/lib/admin.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/tasiyicilar/$id")({
  component: CarrierDetail,
});

const fmt = (n: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);

function CarrierDetail() {
  const { id } = Route.useParams();
  const fn = useServerFn(adminGetCarrierStats);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-carrier", id],
    queryFn: () => fn({ data: { carrierId: id } }),
  });

  if (isLoading || !data) return <div className="text-muted-foreground">Yükleniyor...</div>;

  return (
    <div className="space-y-6">
      <Link to="/admin/tasiyicilar" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Taşıyıcılar
      </Link>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{data.profile?.full_name ?? "—"}</h1>
          <p className="text-sm text-muted-foreground">{data.profile?.phone ?? "telefon yok"}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Genel Toplam</div>
          <div className="text-2xl font-bold">{fmt(data.grand_total)}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Aylık Toplam</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Ay</TableHead><TableHead className="text-right">Fatura</TableHead><TableHead className="text-right">Tutar</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.monthly.length === 0 && <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">Veri yok</TableCell></TableRow>}
                {data.monthly.map((r) => (
                  <TableRow key={r.period}><TableCell>{r.period}</TableCell><TableCell className="text-right">{r.count}</TableCell><TableCell className="text-right font-medium">{fmt(r.total)}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Yıllık Toplam</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Yıl</TableHead><TableHead className="text-right">Fatura</TableHead><TableHead className="text-right">Tutar</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.yearly.length === 0 && <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">Veri yok</TableCell></TableRow>}
                {data.yearly.map((r) => (
                  <TableRow key={r.period}><TableCell>{r.period}</TableCell><TableCell className="text-right">{r.count}</TableCell><TableCell className="text-right font-medium">{fmt(r.total)}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Tüm Faturalar</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Tarih</TableHead><TableHead>Kaynak</TableHead><TableHead>Not</TableHead><TableHead className="text-right">Tutar</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.invoices.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Fatura yok</TableCell></TableRow>}
              {data.invoices.map((i: any) => (
                <TableRow key={i.id}>
                  <TableCell>{new Date(i.issued_at).toLocaleDateString("tr-TR")}</TableCell>
                  <TableCell>{i.source === "auto" ? "Otomatik" : "Manuel"}</TableCell>
                  <TableCell className="max-w-[280px] truncate">{i.notes ?? "—"}</TableCell>
                  <TableCell className="text-right font-medium">{fmt(Number(i.amount))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
