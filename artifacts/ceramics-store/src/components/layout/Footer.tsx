import { Link } from "wouter";
import { Instagram } from "lucide-react";

const INSTAGRAM_URL = "https://www.instagram.com/savarohomes";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-8">
          <div className="col-span-2 space-y-6">
            <h3 className="font-display text-3xl">Savaro</h3>
            <p className="text-background/70 max-w-sm leading-relaxed">
              Beautifying your homes, one piece at a time. Artisan crafted ceramics designed for modern living and everyday rituals.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-background/10 hover:bg-background/20 text-background px-4 py-2 rounded-full text-sm transition-colors"
            >
              <Instagram className="w-4 h-4" />
              @savarohomes
            </a>
          </div>
          
          <div className="space-y-6">
            <h4 className="font-display text-xl uppercase tracking-widest text-background/90">Shop</h4>
            <ul className="space-y-4">
              <li><Link href="/shop/Tableware" className="text-background/70 hover:text-background transition-colors">Tableware</Link></li>
              <li><Link href="/shop/Mugs & Cups" className="text-background/70 hover:text-background transition-colors">Mugs & Cups</Link></li>
              <li><Link href="/shop/Home & Living" className="text-background/70 hover:text-background transition-colors">Home Decor</Link></li>
              <li><Link href="/shop/Sale" className="text-primary hover:text-primary/80 transition-colors">Sale</Link></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="font-display text-xl uppercase tracking-widest text-background/90">Discover</h4>
            <ul className="space-y-4">
              <li><Link href="/blog" className="text-background/70 hover:text-background transition-colors">Journal</Link></li>
              <li><Link href="/experiences" className="text-background/70 hover:text-background transition-colors">Experiences</Link></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="font-display text-xl uppercase tracking-widest text-background/90">Support</h4>
            <ul className="space-y-4">
              <li><a href="mailto:hello@savaro.in" className="text-background/70 hover:text-background transition-colors">Contact Us</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Care Instructions</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-background/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-background/50 text-sm">
            © {new Date().getFullYear()} Savaro. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-background/50 hover:text-background transition-colors flex items-center gap-1.5 text-sm"
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
