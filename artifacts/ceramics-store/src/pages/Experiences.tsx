import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, CalendarDays, ArrowRight } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Experience = {
  id: number; slug: string; title: string; excerpt: string;
  coverImage: string; location: string; eventDate: string; publishedAt: string;
};

function imgSrc(url: string) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE}/${url.replace(/^\//, "")}`;
}

export default function ExperiencesPage() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/experiences`)
      .then(r => r.json())
      .then(d => { setItems(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-16 text-center">
        <h1 className="font-display text-5xl md:text-6xl text-foreground mb-4">Experiences</h1>
        <div className="w-16 h-px bg-primary mx-auto mb-4" />
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">Workshops, pop-ups, and moments crafted for those who love the art of ceramics.</p>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="rounded-xl bg-muted animate-pulse h-72" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-secondary rounded-2xl border border-dashed border-border">
          <p className="text-muted-foreground text-lg">No upcoming experiences published yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {items.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Link href={`/experiences/${item.slug}`} className="group block bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-[16/9] overflow-hidden bg-muted">
                  {item.coverImage ? (
                    <img src={imgSrc(item.coverImage)} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
                      <span className="font-display text-6xl text-primary/30">✦</span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-3">
                    {item.eventDate && (
                      <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> {item.eventDate}</span>
                    )}
                    {item.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.location}</span>
                    )}
                  </div>
                  <h2 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors mb-2">{item.title}</h2>
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{item.excerpt}</p>
                  <div className="flex items-center gap-1 mt-4 text-primary text-sm font-medium">
                    Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
