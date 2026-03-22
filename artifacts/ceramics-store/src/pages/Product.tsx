import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/hooks/use-cart";
import { useProduct, useProducts } from "@/hooks/use-products";
import { Minus, Plus, ShoppingBag, Truck, ShieldCheck, CheckCircle } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { motion, AnimatePresence } from "framer-motion";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const slug = params?.slug;

  const { product, loading, error } = useProduct(slug);
  const { products: relatedProducts } = useProducts(product?.category);

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    setQuantity(1);
    setActiveImage(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-24 max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-12 lg:gap-20">
          <div className="w-full md:w-1/2 aspect-[4/5] bg-secondary rounded-xl animate-pulse" />
          <div className="w-full md:w-1/2 space-y-6 pt-8">
            <div className="h-4 bg-secondary rounded w-1/3 animate-pulse" />
            <div className="h-12 bg-secondary rounded animate-pulse" />
            <div className="h-8 bg-secondary rounded w-1/4 animate-pulse" />
            <div className="h-24 bg-secondary rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen pt-32 pb-24 text-center">
        <h1 className="font-display text-4xl mb-4">Product Not Found</h1>
        <Link href="/shop">
          <Button>Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const related = relatedProducts.filter((p) => p.slug !== product.slug).slice(0, 4);

  const imgUrl = (src: string) =>
    src.startsWith("http") ? src : `${import.meta.env.BASE_URL}${src.replace(/^\//, "")}`;

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link href={`/shop/${encodeURIComponent(product.category)}`} className="hover:text-foreground">{product.category}</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate">{product.name}</span>
        </div>

        <div className="flex flex-col md:flex-row gap-12 lg:gap-20">
          {/* Product Images */}
          <div className="w-full md:w-1/2">
            <div className="aspect-[4/5] bg-secondary rounded-xl overflow-hidden relative shadow-sm mb-4">
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                {product.badges.map((badge) => (
                  <Badge
                    key={badge}
                    variant={badge === "sale" ? "sale" : badge === "new" ? "new" : "default"}
                    className="uppercase tracking-wider px-3 py-1"
                  >
                    {badge}
                  </Badge>
                ))}
              </div>
              <img
                src={imgUrl(images[activeImage])}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
              {/* Watermark */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none" aria-hidden>
                <span
                  className="text-white/20 font-display text-5xl font-bold tracking-[0.3em] uppercase rotate-[-30deg]"
                  style={{ textShadow: "0 1px 2px rgba(0,0,0,0.1)" }}
                >
                  SAVARO
                </span>
              </div>
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-colors ${
                      idx === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={imgUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="w-full md:w-1/2 flex flex-col justify-center">
            <p className="text-sm uppercase tracking-widest text-primary mb-3">Savaro Ceramics</p>
            <h1 className="font-display text-4xl lg:text-5xl text-foreground leading-tight mb-4">
              {product.name}
            </h1>

            <div className="flex items-end gap-4 mb-6 pb-6 border-b border-border">
              <span className="text-2xl font-medium text-foreground">{formatPrice(product.price)}</span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through mb-0.5">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Quantity</span>
                <div className="flex items-center border border-border rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <Button
                  size="lg"
                  className="w-full h-14 text-lg gap-3"
                  onClick={handleAddToCart}
                  disabled={added}
                >
                  {added ? (
                    <motion.span
                      key="added"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Added to Bag!
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      Add to Cart
                    </motion.span>
                  )}
                </Button>
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-muted/50 p-6 rounded-xl">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Free Shipping over Rs. 2,000</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Safe Packaging Guarantee</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-32 pt-16 border-t border-border">
            <h2 className="font-display text-3xl mb-10 text-center">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
