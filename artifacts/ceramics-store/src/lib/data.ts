export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  description: string;
  category: string;
  images: string[];
  image: string;
  badges: string[];
};

export const CATEGORIES = [
  "Mugs & Cups",
  "Tableware",
  "Kitchenware",
  "Home & Living",
  "Gifting",
  "Sale",
];

export const CATEGORY_IMAGES: Record<string, string> = {
  "Mugs & Cups": "/products/bada-bhai-mug-styled.jpg",
  "Tableware": "/products/good-day-plate-1.jpg",
  "Kitchenware": "/products/cream-chip-dip-styled.jpg",
  "Home & Living": "/products/yellow-vase-1.jpg",
  "Gifting": "/products/bada-bhai-mug-styled.jpg",
  "Sale": "/products/chip-dip-blue.jpg",
};

