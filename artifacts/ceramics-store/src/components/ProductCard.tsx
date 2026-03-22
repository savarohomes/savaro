import { Link } from "wouter";
import { Product } from "@/lib/data";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/hooks/use-cart";
import { ShoppingBag } from "lucide-react";
import savaroWatermark from "/savaro-watermark.png";

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
  };

  const imgSrc = product.image.startsWith("http")
    ? product.image
    : `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`;

  return (
    <Link href={`/product/${product.slug}`} className="group block cursor-pointer">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted mb-4">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {product.badges.map((badge) => (
            <Badge
              key={badge}
              variant={badge === "sale" ? "sale" : badge === "new" ? "new" : "default"}
              className="uppercase text-[10px]"
            >
              {badge}
            </Badge>
          ))}
        </div>

        <img
          src={imgSrc}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Savaro watermark overlay */}
        <div
          className="pointer-events-none absolute inset-0 flex items-end justify-end p-3 select-none"
          aria-hidden="true"
        >
          <img
            src={savaroWatermark}
            alt="Savaro"
            className="w-20 opacity-40 mix-blend-multiply"
            style={{ filter: "brightness(0.6) sepia(0.3)" }}
          />
        </div>

        {/* Quick Add Button */}
        <div className="absolute bottom-4 left-0 right-0 px-4 opacity-0 translate-y-4 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0">
          <button
            onClick={handleAddToCart}
            className="w-full bg-background/90 backdrop-blur-sm text-foreground py-3 text-sm font-medium rounded-sm shadow-lg hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
        </div>
      </div>

      <div className="space-y-1 text-center md:text-left">
        <h3 className="font-display text-lg text-foreground truncate">{product.name}</h3>
        <div className="flex items-center justify-center md:justify-start gap-2">
          <p className="text-muted-foreground font-medium">{formatPrice(product.price)}</p>
          {product.originalPrice && (
            <p className="text-muted-foreground/60 line-through text-sm">
              {formatPrice(product.originalPrice)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
