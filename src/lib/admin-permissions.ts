import type { AdminDepartment } from "@/hooks/useAuth";

export type AdminSection =
  | "overview"
  | "carriers"
  | "customers"
  | "invoices"
  | "ledger"
  | "audit"
  | "livemap";

// Müdür: full access. Yazılım: full technical access. Muhasebe: only finance (invoices + ledger).
// Pazarlama & Satış: people-facing (customers + carriers + overview), no audit log, no finance edits.
export const departmentPermissions: Record<AdminDepartment, AdminSection[]> = {
  mudur: ["overview", "carriers", "customers", "invoices", "ledger", "audit", "livemap"],
  yazilim: ["overview", "carriers", "customers", "invoices", "ledger", "audit", "livemap"],
  muhasebe: ["invoices", "ledger"],
  pazarlama: ["overview", "customers", "carriers", "livemap"],
  satis: ["overview", "customers", "carriers", "livemap"],
};

export function canAccess(dept: AdminDepartment | null, section: AdminSection): boolean {
  if (!dept) return true; // legacy admins without department: full access
  return departmentPermissions[dept]?.includes(section) ?? false;
}

export const departmentLabels: Record<AdminDepartment, string> = {
  mudur: "Müdür",
  muhasebe: "Muhasebe",
  yazilim: "Yazılım",
  pazarlama: "Pazarlama",
  satis: "Satış",
};

export const departmentScopes: Record<AdminDepartment, { title: string; items: string[] }> = {
  mudur: {
    title: "Tüm yetkiler",
    items: ["Genel bakış", "Taşıyıcılar", "Müşteriler", "Faturalar", "Admin kasa", "Denetim logu"],
  },
  muhasebe: {
    title: "Sadece finans",
    items: ["Faturalar (oluştur/listele)", "Ciro & admin kasa", "Yazılıma müdahale edemez"],
  },
  yazilim: {
    title: "Teknik tam erişim",
    items: ["Tüm panel verilerini görebilir", "Sistem denetim logu"],
  },
  pazarlama: {
    title: "Müşteri & pazar verisi",
    items: ["Genel bakış", "Müşteri listesi", "Taşıyıcı listesi", "Finansa erişimi yok"],
  },
  satis: {
    title: "Satış operasyonu",
    items: ["Genel bakış", "Müşteriler", "Taşıyıcılar", "Finansa erişimi yok"],
  },
};
