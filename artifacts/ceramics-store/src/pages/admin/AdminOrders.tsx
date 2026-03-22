import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { useAdminAuth, useAdminFetch } from "@/hooks/use-admin-auth";
import { formatPrice } from "@/lib/utils";
import { Loader2, Search } from "lucide-react";

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type Order = {
  id: number; orderNumber: string; customerName: string; customerEmail: string;
  customerPhone: string; city: string; state: string; pincode: string;
  items: OrderItem[]; total: number; status: string; createdAt: string;
  razorpayPaymentId?: string;
};

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const STATUS_COLOR: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrders() {
  const { token } = useAdminAuth();
  const authFetch = useAdminFetch();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    authFetch("/admin/orders")
      .then((r) => r.json())
      .then((d) => { setOrders(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  const updateStatus = async (id: number, status: string) => {
    if (!token) return;
    setUpdating(id);
    const res = await authFetch(`/admin/orders/${id}/status`, {
      method: "PUT", body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      setOrders((o) => o.map((x) => x.id === id ? { ...x, status: updated.status } : x));
    }
    setUpdating(null);
  };

  const filtered = orders.filter((o) =>
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.customerName.toLowerCase().includes(search.toLowerCase()) ||
    o.customerEmail.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl">Orders</h1>
          <p className="text-muted-foreground text-sm">{orders.length} total orders</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 w-56"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
          {search ? "No orders match your search." : "No orders yet. Share your store!"}
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  {["Order #", "Customer", "Items", "Total", "Payment ID", "Date", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => (
                  <>
                    <tr
                      key={order.id}
                      className="hover:bg-muted/50 cursor-pointer"
                      onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    >
                      <td className="px-4 py-3 font-medium text-primary">#{order.orderNumber}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{(order.items as OrderItem[]).length} item(s)</td>
                      <td className="px-4 py-3 font-medium">{formatPrice(order.total)}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{order.razorpayPaymentId ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full capitalize whitespace-nowrap ${STATUS_COLOR[order.status] ?? ""}`}>
                            {order.status}
                          </span>
                          {updating === order.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          ) : (
                            <select
                              value={order.status}
                              onChange={(e) => updateStatus(order.id, e.target.value)}
                              className="text-xs border border-border rounded px-2 py-1 bg-background focus:outline-none"
                            >
                              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expanded === order.id && (
                      <tr key={`${order.id}-expanded`} className="bg-muted/30">
                        <td colSpan={7} className="px-4 py-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Items</p>
                              {(order.items as OrderItem[]).map((item) => (
                                <p key={item.productId} className="text-sm">{item.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}</p>
                              ))}
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Shipping To</p>
                              <p className="text-sm">{order.city}, {order.state} — {order.pincode}</p>
                              <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
