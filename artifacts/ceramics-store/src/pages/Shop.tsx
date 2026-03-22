import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/data";
import { useProducts } from "@/hooks/use-products";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Shop() {
  const [match, params] = useRoute("/shop/:category");
  const [, navigate] = useLocation();
  const currentCategory = match && params?.category ? decodeURIComponent(params.category) : "All";

  const [isLoaded, setIsLoaded] = useState(false);
  const { products, loading } = useProducts(currentCategory);

  useEffect(() => {
    setIsLoaded(true);
    window.scrollTo(0, 0);
  }, [currentCategory]);

  const goTo = (href: string) => (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    navigate(href);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="font-display text-5xl md:text-6xl text-foreground mb-4">
          {currentCategory === "All" ? "Our Collection" : currentCategory}
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Thoughtfully designed pieces to elevate your everyday living.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 mb-16">
        <button
          onClick={goTo("/shop")}
          onTouchEnd={goTo("/shop")}
          className={cn(
            "px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer",
            currentCategory === "All"
              ? "bg-foreground text-background shadow-md"
              : "bg-secondary text-secondary-foreground hover:bg-border"
          )}
        >
          All Products
        </button>
        {CATEGORIES.map((category) => {
          const href = `/shop/${encodeURIComponent(category)}`;
          return (
            <button
              key={category}
              onClick={goTo(href)}
              onTouchEnd={goTo(href)}
              className={cn(
                "px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer",
                currentCategory === category
                  ? category === "Sale"
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-foreground text-background shadow-md"
                  : category === "Sale"
                  ? "text-primary border border-primary/30 hover:bg-primary/5"
                  : "bg-secondary text-secondary-foreground hover:bg-border"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] bg-secondary rounded-xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Product Grid */}
      {!loading && products.length > 0 && (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-10"
          initial={false}
        >
          <AnimatePresence mode="popLayout">
            {products.map((product, i) => (
              <motion.div
                key={product.slug}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: isLoaded ? 0 : i * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!loading && products.length === 0 && (
        <div className="text-center py-24">
          <p className="text-xl text-muted-foreground">No products found in this category.</p>
          <button onClick={goTo("/shop")} className="mt-6 text-primary hover:underline underline-offset-4">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
