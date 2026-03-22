import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCartStore } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: new (options: object) => { open(): void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID ?? "";

const inputClass = "w-full border border-border rounded-md px-4 py-2.5 text-sm bg-card focus:outline-none focus:ring-2 focus:ring-primary/30";
const labelClass = "block text-sm font-medium text-muted-foreground mb-1";

export default function Checkout() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const [, navigate] = useLocation();

  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = totalPrice > 2000 ? 0 : 150;
  const total = totalPrice + shipping;

  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    address: "", city: "", state: "", pincode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handlePay = async () => {
    setError("");
    const missing = Object.entries(form).find(([, v]) => !v.trim());
    if (missing) return setError("Please fill in all fields.");
    if (items.length === 0) return setError("Your cart is empty.");

    setLoading(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) { setError("Could not load payment gateway. Please try again."); setLoading(false); return; }

      const res = await fetch(`${BASE}/api/razorpay/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });
      if (!res.ok) { setError("Payment setup failed. Please try again."); setLoading(false); return; }
      const { orderId, amount, currency } = await res.json();

      const options = {
        key: RAZORPAY_KEY,
        amount,
        currency,
        name: "Savaro",
        description: "Ceramics Order",
        order_id: orderId,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: "#983E28" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const orderRes = await fetch(`${BASE}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              customerName: form.name,
              customerEmail: form.email,
              customerPhone: form.phone,
              shippingAddress: form.address,
              city: form.city,
              state: form.state,
              pincode: form.pincode,
              items,
              subtotal: totalPrice,
              shipping,
              total,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (orderRes.ok) {
            const order = await orderRes.json();
            clearCart();
            navigate(`/order-confirmation/${order.orderNumber}`);
          } else {
            setError("Payment succeeded but order creation failed. Please contact support.");
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      };
      new window.Razorpay(options).open();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 text-center">
        <h1 className="font-display text-4xl mb-4">Nothing to checkout</h1>
        <Link href="/shop"><Button>Back to Shop</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to bag
      </Link>
      <h1 className="font-display text-4xl md:text-5xl mb-10">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Form */}
        <div className="flex-1 space-y-6">
          <div>
            <h2 className="font-display text-2xl mb-4">Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Full Name</label>
                <input type="text" value={form.name} onChange={set("name")} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Email</label>
                <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" className={inputClass} />
              </div>
            </div>
          </div>
          <div>
            <h2 className="font-display text-2xl mb-4">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Address</label>
                <input type="text" value={form.address} onChange={set("address")} placeholder="House / Flat / Street" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>City</label>
                <input type="text" value={form.city} onChange={set("city")} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>State</label>
                <input type="text" value={form.state} onChange={set("state")} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Pincode</label>
                <input type="text" value={form.pincode} onChange={set("pincode")} placeholder="400001" className={inputClass} />
              </div>
            </div>
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button size="lg" className="w-full h-14 text-lg" onClick={handlePay} disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            {loading ? "Processing..." : `Pay ${formatPrice(total)} with Razorpay`}
          </Button>
          <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Secured by Razorpay · UPI · Cards · Net Banking
          </p>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-muted rounded-2xl p-6 sticky top-32">
            <h2 className="font-display text-xl mb-4 border-b border-border/50 pb-3">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-muted-foreground truncate pr-2">{item.name} × {item.quantity}</span>
                  <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border/50 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span><span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-display text-lg pt-2 border-t border-border/50">
                <span>Total</span><span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
