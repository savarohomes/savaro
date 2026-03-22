import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { useCartStore } from "@/hooks/use-cart";
import { CATEGORIES } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const cartItemsCount = useCartStore((state) => state.totalItems);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 w-full z-50 transition-all duration-300 border-b",
          isScrolled 
            ? "bg-background/95 backdrop-blur-md border-border/50 py-4 shadow-sm" 
            : "bg-background border-transparent py-6"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button 
              className="lg:hidden p-2 -ml-2 text-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Desktop Nav - Left */}
            <nav className="hidden lg:flex items-center gap-6 flex-1">
              <Link href="/shop" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Shop All
              </Link>
              <Link href="/shop/Mugs & Cups" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Mugs
              </Link>
              <Link href="/shop/Tableware" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Tableware
              </Link>
              <Link href="/shop/Home & Living" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Home
              </Link>
              <Link href="/shop/Gifting" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Gifting
              </Link>
              <Link href="/shop/Sale" className="text-xs font-medium uppercase tracking-wider text-primary hover:text-primary/80 transition-colors">
                Sale
              </Link>
              <span className="w-px h-4 bg-border" />
              <Link href="/experiences" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Experiences
              </Link>
              <Link href="/blog" className="text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors">
                Journal
              </Link>
            </nav>

            {/* Logo */}
            <Link href="/" className="flex-1 lg:flex-none text-center">
              <span className="font-display text-3xl md:text-4xl font-semibold tracking-wide text-foreground">
                Savaro
              </span>
            </Link>

            {/* Desktop Nav - Right */}
            <div className="flex items-center justify-end gap-4 flex-1">
              <button className="p-2 text-foreground hover:text-primary transition-colors hidden sm:block">
                <Search className="w-5 h-5" />
              </button>
              <Link href="/cart" className="p-2 text-foreground hover:text-primary transition-colors relative block">
                <ShoppingBag className="w-5 h-5" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center translate-x-1 -translate-y-1">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={cn(
          "fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Menu Sidebar */}
      <div 
        className={cn(
          "fixed top-0 left-0 bottom-0 w-4/5 max-w-sm bg-background z-[70] shadow-2xl transition-transform duration-500 ease-in-out lg:hidden flex flex-col",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <span className="font-display text-2xl font-semibold">Savaro</span>
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 -mr-2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-6 flex flex-col gap-6">
          <Link href="/" className="text-lg font-medium">Home</Link>
          <div className="h-px bg-border/50 w-full" />
          <Link href="/shop" className="text-lg font-medium">Shop All</Link>
          {CATEGORIES.map(category => (
            <Link 
              key={category} 
              href={`/shop/${category}`}
              className={cn(
                "text-lg",
                category === "Sale" ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {category}
            </Link>
          ))}
          <div className="h-px bg-border/50 w-full" />
          <Link href="/experiences" className="text-lg font-medium">Experiences</Link>
          <Link href="/blog" className="text-lg font-medium">Journal</Link>
        </div>
      </div>
    </>
  );
}
