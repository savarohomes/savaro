import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { formatPrice } from "@/lib/utils";
import { Package, ShoppingBag, TrendingUp, Clock, Loader2 } from "lucide-react";

type Stats = {
  products: number; orders: number; pending: number; revenue: number;
  recentOrders: Array<{ id: number; orderNumber: string; customerName: string; total: number; status: string; createdAt: string }>;
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminDashboard() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    authFetch("/admin/dashboard")
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  const cards = stats ? [
    { label: "Total Products", value: stats.products, icon: Package, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Orders", value: stats.orders, icon: ShoppingBag, color: "text-purple-600", bg: "bg-purple-50" },
    { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Revenue", value: formatPrice(stats.revenue), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
  ] : [];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="font-display text-3xl text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back — here's what's happening.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {cards.map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-card rounded-xl border border-border p-5">
                <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          <div className="bg-card rounded-xl border border-border">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-medium text-foreground">Recent Orders</h2>
            </div>
            {stats.recentOrders.length === 0 ? (
              <p className="text-center py-10 text-muted-foreground text-sm">No orders yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {stats.recentOrders.map((o) => (
                  <div key={o.id} className="px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">#{o.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{o.customerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">{formatPrice(o.total)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[o.status] ?? "bg-gray-100 text-gray-700"}`}>
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
