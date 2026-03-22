import { useEffect, useState, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES, CATEGORY_IMAGES } from "@/lib/data";
import { useProducts } from "@/hooks/use-products";
import { useSlides, type HeroSlide } from "@/hooks/use-slides";
import { ChevronLeft, ChevronRight, ArrowRight, Calendar, MapPin } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: 0,
    imageUrl: `images/hero-home.png`,
    title: "Beautifying your homes, one piece at a time.",
    subtitle: "",
    buttonLabel: "Shop Collection",
    buttonLink: "/shop",
    sortOrder: 0,
    active: true,
  }
];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function imgSrc(url: string) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${BASE}/${url.replace(/^\//, "")}`;
}

function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState(1);

  const next = useCallback(() => {
    setDir(1);
    setCurrent((c) => (c + 1) % slides.length);
  }, [slides.length]);

  const prev = () => {
    setDir(-1);
    setCurrent((c) => (c - 1 + slides.length) % slides.length);
  };

  const goTo = (i: number) => {
    setDir(i > current ? 1 : -1);
    setCurrent(i);
  };

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [slides.length, next]);

  const slide = slides[current];

  return (
    <section className="relative h-[85vh] w-full flex items-center justify-center overflow-hidden bg-muted">
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={slide.id}
          custom={dir}
          initial={{ opacity: 0, x: dir * 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -80 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <img
            src={imgSrc(slide.imageUrl)}
            alt={slide.title || "Savaro hero"}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
        </motion.div>
      </AnimatePresence>

      {/* Text */}
      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto mt-16 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={`text-${slide.id}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {slide.title && (
              <h1 className="font-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 leading-tight drop-shadow-sm">
                {slide.title}
              </h1>
            )}
            {slide.subtitle && (
              <p className="text-white/90 text-lg md:text-xl mb-6 drop-shadow">{slide.subtitle}</p>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-auto mt-4">
          <Link href={slide.buttonLink || "/shop"}>
            <Button size="lg" className="bg-white text-foreground hover:bg-white/90 text-lg px-10 h-14">
              {slide.buttonLabel || "Shop Collection"}
            </Button>
          </Link>
        </div>
      </div>

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-4 md:left-8 z-20 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-4 md:right-8 z-20 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === current ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

type BlogPost = { id: number; slug: string; title: string; excerpt: string; coverImage: string; author: string; publishedAt: string };
type Experience = { id: number; slug: string; title: string; excerpt: string; coverImage: string; location: string; eventDate: string };

export default function Home() {
  const { products: allProducts } = useProducts();
  const { slides, loading: slidesLoading } = useSlides();
  const featuredProducts = allProducts.filter(p => p.badges.includes("bestseller")).slice(0, 4);
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);

  useEffect(() => {
    fetch(`${BASE}/api/blogs`).then(r => r.json()).then(d => Array.isArray(d) && setRecentPosts(d.slice(0, 3))).catch(() => {});
    fetch(`${BASE}/api/experiences`).then(r => r.json()).then(d => Array.isArray(d) && setExperiences(d.slice(0, 2))).catch(() => {});
  }, []);

  const activeSlides = slides.length > 0 ? slides : FALLBACK_SLIDES;

  const imgUrl = (src: string) =>
    src.startsWith("http") ? src : `${BASE}/${src.replace(/^\//, "")}`;

  return (
    <div className="min-h-screen">
      {/* Hero Carousel */}
      {!slidesLoading && <HeroCarousel slides={activeSlides} />}
      {slidesLoading && (
        <section className="relative h-[85vh] w-full bg-muted animate-pulse flex items-center justify-center">
          <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </section>
      )}

      {/* Shop by Category */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
          variants={fadeUp}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl md:text-5xl text-foreground mb-4">Shop by Category</h2>
          <div className="w-16 h-px bg-primary mx-auto"></div>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {CATEGORIES.map((category, i) => (
            <Link key={category} href={`/shop/${encodeURIComponent(category)}`}>
              <motion.div
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { delay: i * 0.1 } } }}
                className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer shadow-sm"
              >
                <img
                  src={imgUrl(CATEGORY_IMAGES[category] ?? "/products/bada-bhai-mug.jpg")}
                  alt={category}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                  <span className="font-display text-base md:text-lg text-white drop-shadow-md leading-tight">
                    {category}
                  </span>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="bg-primary text-primary-foreground py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="font-display text-4xl md:text-5xl">Curate Your Collection</h2>
          <p className="text-lg md:text-xl font-light text-primary-foreground/90">
            Pay for 7, Get 10. Elevate your entire dining experience with our special bundle offer. Automatically applied at checkout.
          </p>
          <Link href="/shop/Tableware">
            <Button variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary mt-4">
              Explore Sets
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <h2 className="font-display text-4xl md:text-5xl text-foreground">New & Noteworthy</h2>
          <Link href="/shop" className="hidden md:block text-primary hover:underline underline-offset-4 font-medium uppercase tracking-wider text-sm">
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.length > 0
            ? featuredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))
            : Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] bg-secondary rounded-xl animate-pulse" />
              ))
          }
        </div>
        <div className="mt-10 text-center md:hidden">
          <Link href="/shop">
            <Button variant="outline" className="w-full">View All Products</Button>
          </Link>
        </div>
      </section>

      {/* Experiences */}
      {experiences.length > 0 && (
        <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-4xl md:text-5xl text-foreground mb-2">Experiences</h2>
              <div className="w-16 h-px bg-primary" />
            </div>
            <Link href="/experiences" className="hidden md:flex items-center gap-1 text-primary hover:underline underline-offset-4 font-medium uppercase tracking-wider text-sm">
              All Experiences <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {experiences.map((exp, i) => (
              <motion.div key={exp.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { delay: i * 0.15 } } }}>
                <Link href={`/experiences/${exp.slug}`} className="group block rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg transition-shadow">
                  <div className="aspect-[16/9] overflow-hidden bg-muted">
                    {exp.coverImage
                      ? <img src={imgSrc(exp.coverImage)} alt={exp.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      : <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center"><span className="font-display text-5xl text-primary/30">✦</span></div>}
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-3">
                      {exp.eventDate && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{exp.eventDate}</span>}
                      {exp.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{exp.location}</span>}
                    </div>
                    <h3 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors mb-2">{exp.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{exp.excerpt}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-6 text-center md:hidden">
            <Link href="/experiences"><Button variant="outline">All Experiences</Button></Link>
          </div>
        </section>
      )}

      {/* Journal / Blog */}
      {recentPosts.length > 0 && (
        <section className="bg-secondary py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="flex items-end justify-between mb-12">
              <div>
                <h2 className="font-display text-4xl md:text-5xl text-foreground mb-2">From the Journal</h2>
                <div className="w-16 h-px bg-primary" />
              </div>
              <Link href="/blog" className="hidden md:flex items-center gap-1 text-primary hover:underline underline-offset-4 font-medium uppercase tracking-wider text-sm">
                All Stories <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {recentPosts.map((post, i) => (
                <motion.div key={post.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { delay: i * 0.1 } } }}>
                  <Link href={`/blog/${post.slug}`} className="group block">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-muted mb-4">
                      {post.coverImage
                        ? <img src={imgSrc(post.coverImage)} alt={post.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        : <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center"><span className="font-display text-4xl text-primary/40">S</span></div>}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{post.author}</p>
                    <h3 className="font-display text-xl text-foreground group-hover:text-primary transition-colors mb-1 leading-snug">{post.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                    <div className="flex items-center gap-1 mt-3 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      Read more <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="mt-8 text-center md:hidden">
              <Link href="/blog"><Button variant="outline">All Stories</Button></Link>
            </div>
          </div>
        </section>
      )}

      {/* Brand Story */}
      <section className="bg-secondary py-20 lg:py-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:flex items-center">
          <div className="lg:w-1/2 lg:py-24 lg:pr-16 space-y-6">
            <h2 className="font-display text-4xl md:text-5xl text-foreground">The Artisan's Touch</h2>
            <div className="w-16 h-px bg-primary"></div>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Every piece at Savaro is born from a reverence for the earth. We partner with master ceramicists who blend traditional wheel-throwing techniques with modern, minimalist aesthetics.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The result? Timeless objects that bring warmth, texture, and soul into your daily rituals. Perfectly imperfect, just as nature intended.
            </p>
            <div className="pt-4">
              <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
                Read Our Story
              </Button>
            </div>
          </div>
          <div className="lg:w-1/2 mt-12 lg:mt-0 h-[400px] lg:h-[600px] relative">
            <img
              src={`${BASE}/images/brand-story.png`}
              alt="Pottery making"
              className="absolute inset-0 w-full h-full object-cover lg:rounded-l-2xl shadow-2xl shadow-black/5"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
