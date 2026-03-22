import { Link } from "wouter";
import { useCartStore } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Cart() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = totalPrice > 2000 ? 0 : 150;
  const total = totalPrice + shipping;

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-background">
      <h1 className="font-display text-4xl md:text-5xl mb-12 text-foreground">Shopping Bag</h1>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-secondary rounded-2xl border border-border border-dashed">
          <p className="text-xl text-muted-foreground mb-6">Your bag is currently empty.</p>
          <Link href="/shop">
            <Button size="lg" className="px-8">Continue Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="flex-1 space-y-6">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
                  className="flex gap-4 md:gap-6 py-6 border-b border-border"
                >
                  <Link href={`/product/${item.productId}`} className="shrink-0 block">
                    <img
                      src={item.image.startsWith("http") ? item.image : `${import.meta.env.BASE_URL}${item.image.replace(/^\//, "")}`}
                      alt={item.name}
                      className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-md bg-muted"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <Link href={`/product/${item.productId}`} className="font-display text-xl md:text-2xl hover:text-primary transition-colors block">
                          {item.name}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-0.5">{formatPrice(item.price)} each</p>
                      </div>
                      <p className="font-medium text-lg shrink-0">{formatPrice(item.price * item.quantity)}</p>
                    </div>

                    <div className="flex justify-between items-end mt-4">
                      <div className="flex items-center border border-border rounded-md bg-background">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-muted-foreground hover:text-destructive flex items-center gap-1.5 text-sm transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-muted rounded-2xl p-6 md:p-8 sticky top-32">
              <h2 className="font-display text-2xl mb-6 border-b border-border/50 pb-4">Order Summary</h2>

              <div className="space-y-3 mb-4 text-sm">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-muted-foreground">
                    <span className="truncate pr-2">{item.name} × {item.quantity}</span>
                    <span className="shrink-0 text-foreground font-medium">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6 pt-3 border-t border-border/40 text-sm md:text-base">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-foreground font-medium">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-foreground font-medium">
                    {shipping === 0 ? "Free" : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              <div className="border-t border-border/50 pt-4 mb-8">
                <div className="flex justify-between items-center">
                  <span className="font-display text-xl">Total</span>
                  <span className="font-display text-2xl text-primary">{formatPrice(total)}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground mt-2 text-right">
                    Add {formatPrice(2000 - totalPrice)} more for free shipping
                  </p>
                )}
              </div>

              <Link href="/checkout" className="block">
                <Button size="lg" className="w-full h-14 text-lg flex justify-between items-center px-6">
                  <span>Checkout</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>

              <div className="mt-6 text-center">
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Secure checkout · Savaro
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
