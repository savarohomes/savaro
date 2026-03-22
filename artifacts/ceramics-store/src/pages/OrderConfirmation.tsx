import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";

type OrderItem = { productId: string; name: string; price: number; quantity: number; image: string };
type Order = {
  id: number; orderNumber: string; customerName: string; customerEmail: string;
  customerPhone: string; shippingAddress: string; city: string; state: string; pincode: string;
  items: OrderItem[]; subtotal: number; shipping: number; total: number; status: string;
  createdAt: string;
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:orderNumber");
  const orderNumber = params?.orderNumber;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`${BASE}/api/orders/${orderNumber}`)
      .then((r) => r.json())
      .then((data) => { setOrder(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return (
    <div className="min-h-screen pt-32 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (!order) return (
    <div className="min-h-screen pt-32 text-center">
      <h1 className="font-display text-4xl mb-4">Order not found</h1>
      <Link href="/shop"><Button>Continue Shopping</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h1 className="font-display text-4xl md:text-5xl mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground text-lg">Thank you, {order.customerName}. Your order is on its way.</p>
      </div>

      <div className="bg-muted rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border/50">
          <Package className="w-5 h-5 text-primary" />
          <span className="font-medium">Order #{order.orderNumber}</span>
          <span className="ml-auto text-sm capitalize bg-primary/10 text-primary px-3 py-1 rounded-full">{order.status}</span>
        </div>

        <div className="space-y-3 mb-6">
          {(order.items as OrderItem[]).map((item) => (
            <div key={item.productId} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{item.name} × {item.quantity}</span>
              <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-border/50 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Shipping</span><span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
          </div>
          <div className="flex justify-between font-display text-xl pt-2 border-t border-border/50">
            <span>Total Paid</span><span className="text-primary">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="bg-muted rounded-2xl p-6 mb-8">
        <h3 className="font-medium mb-2">Shipping To</h3>
        <p className="text-muted-foreground text-sm">
          {order.shippingAddress}, {order.city}, {order.state} — {order.pincode}
        </p>
        <p className="text-muted-foreground text-sm mt-1">{order.customerEmail} · {order.customerPhone}</p>
      </div>

      <p className="text-center text-sm text-muted-foreground mb-6">
        A confirmation email will be sent to <strong>{order.customerEmail}</strong>
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/shop" className="flex-1">
          <Button variant="outline" className="w-full">Continue Shopping</Button>
        </Link>
        <Link href="/" className="flex-1">
          <Button className="w-full">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
