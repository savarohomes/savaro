import { useState, useEffect } from "react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export type HeroSlide = {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonLink: string;
  sortOrder: number;
  active: boolean;
};

export function useSlides() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/slides`)
      .then((r) => r.json())
      .then((data) => { setSlides(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return { slides, loading };
}
