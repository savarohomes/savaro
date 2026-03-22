import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, CalendarDays, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type Experience = {
  id: number; slug: string; title: string; excerpt: string;
  content: string; coverImage: string; location: string; eventDate: string;
};

function imgSrc(url: string) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE}/${url.replace(/^\//, "")}`;
}

function renderContent(text: string) {
  return text.split(/\n\n+/).map((para, i) => (
    <p key={i} className="text-foreground/80 text-base md:text-lg leading-relaxed">
      {para.split("\n").map((line, j, arr) => (
        <span key={j}>{line}{j < arr.length - 1 && <br />}</span>
      ))}
    </p>
  ));
}

export default function ExperienceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/experiences/${slug}`)
      .then(r => { if (!r.ok) { setNotFound(true); setLoading(false); return null; } return r.json(); })
      .then(d => { if (d) setItem(d); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen pt-28 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  if (notFound || !item) return (
    <div className="min-h-screen pt-28 pb-24 text-center px-4">
      <h1 className="font-display text-4xl mb-4">Experience not found</h1>
      <Link href="/experiences"><Button variant="outline">Back to Experiences</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen pt-28 pb-24 px-4">
      <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
        <Link href="/experiences" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> All Experiences
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-4">
          {item.eventDate && <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4" /> {item.eventDate}</span>}
          {item.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {item.location}</span>}
        </div>

        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground mb-6 leading-tight">{item.title}</h1>

        {item.excerpt && (
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed border-l-2 border-primary pl-4">{item.excerpt}</p>
        )}

        {item.coverImage && (
          <div className="aspect-[16/9] overflow-hidden rounded-2xl mb-10">
            <img src={imgSrc(item.coverImage)} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="space-y-5">{renderContent(item.content)}</div>

        <div className="mt-16 pt-8 border-t border-border">
          <Link href="/experiences"><Button variant="outline" className="gap-2"><ArrowLeft className="w-4 h-4" /> All Experiences</Button></Link>
        </div>
      </motion.article>
    </div>
  );
}
