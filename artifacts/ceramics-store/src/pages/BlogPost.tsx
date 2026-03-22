import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Calendar, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type BlogPost = {
  id: number; slug: string; title: string; excerpt: string;
  content: string; coverImage: string; author: string; publishedAt: string;
};

function imgSrc(url: string) {
  if (!url) return "";
  return url.startsWith("http") ? url : `${BASE}/${url.replace(/^\//, "")}`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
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

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/blogs/${slug}`)
      .then(r => { if (!r.ok) { setNotFound(true); setLoading(false); return null; } return r.json(); })
      .then(d => { if (d) setPost(d); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen pt-28 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
    </div>
  );

  if (notFound || !post) return (
    <div className="min-h-screen pt-28 pb-24 text-center px-4">
      <h1 className="font-display text-4xl mb-4">Story not found</h1>
      <Link href="/blog"><Button variant="outline">Back to Journal</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen pt-28 pb-24 px-4">
      <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Journal
        </Link>

        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>{post.publishedAt ? formatDate(post.publishedAt) : ""}</span>
          <span className="opacity-40">·</span>
          <span>{post.author}</span>
        </div>

        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground mb-6 leading-tight">{post.title}</h1>

        {post.excerpt && (
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed border-l-2 border-primary pl-4">{post.excerpt}</p>
        )}

        {post.coverImage && (
          <div className="aspect-[16/9] overflow-hidden rounded-2xl mb-10">
            <img src={imgSrc(post.coverImage)} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="prose-savaro space-y-5">
          {renderContent(post.content)}
        </div>

        <div className="mt-16 pt-8 border-t border-border">
          <Link href="/blog"><Button variant="outline" className="gap-2"><ArrowLeft className="w-4 h-4" /> More Stories</Button></Link>
        </div>
      </motion.article>
    </div>
  );
}
