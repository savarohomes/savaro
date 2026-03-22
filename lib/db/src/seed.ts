import { db } from "./index";
import { productsTable, type InsertProduct } from "./schema/products";
import { sql } from "drizzle-orm";

const products: InsertProduct[] = [
  // Mugs & Cups
  {
    slug: "m1",
    name: "Bada Bhai Mug",
    price: 649,
    description: "Hand-painted ceramic mug with 'बड़ा भाई' lettering and a sweet red heart. A heartfelt tribute to the big brother in your life. Perfect as a gift.",
    category: "Mugs & Cups",
    images: ["/products/bada-bhai-mug.jpg", "/products/bada-bhai-mug-styled.jpg"],
    image: "/products/bada-bhai-mug.jpg",
    badges: ["bestseller"],
  },
  {
    slug: "m2",
    name: "Bada Bhai Mug - Styled",
    price: 649,
    description: "The iconic Bada Bhai mug styled beautifully for morning chai or coffee. Chunky ceramic form with expressive Hindi typography.",
    category: "Mugs & Cups",
    images: ["/products/bada-bhai-mug-styled.jpg", "/products/bada-bhai-mug.jpg"],
    image: "/products/bada-bhai-mug-styled.jpg",
    badges: ["new"],
  },

  // Tableware
  {
    slug: "t1",
    name: "Good Day Toast Plate - Blue",
    price: 799,
    description: "Whimsical toast-shaped ceramic plate with embossed 'Good Day' lettering. Blue trim edition. Makes breakfast magical!",
    category: "Tableware",
    images: ["/products/good-day-plate-1.jpg", "/products/good-day-plate-2.jpg"],
    image: "/products/good-day-plate-1.jpg",
    badges: ["new"],
  },
  {
    slug: "t2",
    name: "Good Day Toast Plate - Orange",
    price: 799,
    description: "Toast-shaped ceramic plate in warm orange trim. A conversation starter at every table. Pair both colors for a full set.",
    category: "Tableware",
    images: ["/products/good-day-plate-2.jpg", "/products/good-day-plate-1.jpg"],
    image: "/products/good-day-plate-2.jpg",
    badges: ["new"],
  },
  {
    slug: "t3",
    name: "Teal Wave Platter",
    price: 1899,
    description: "Stunning hand-glazed teal oval platter with fluid wave edges and natural terracotta rim. A showpiece for your table.",
    category: "Tableware",
    images: ["/products/teal-plate.jpg", "/products/teal-plate-2.jpg"],
    image: "/products/teal-plate.jpg",
    badges: ["bestseller"],
  },
  {
    slug: "t4",
    name: 'Yellow Scallop Plate 8"',
    price: 1299,
    description: "Golden yellow scalloped-edge ceramic plate with intricate honeycomb texture. Elevate your everyday dining.",
    category: "Tableware",
    images: ["/products/yellow-scallop-plate.jpg", "/products/yellow-plate-styled.jpg"],
    image: "/products/yellow-scallop-plate.jpg",
    badges: [],
  },
  {
    slug: "t5",
    name: "Yellow Scallop Plate & Dip Set",
    price: 1699,
    description: "Complete set — 8\" yellow scalloped plate paired with a matching 3\" dip bowl. Perfect for entertaining.",
    category: "Tableware",
    images: ["/products/yellow-plate-styled.jpg", "/products/yellow-scallop-plate.jpg", "/products/yellow-dip-bowl.jpg"],
    image: "/products/yellow-plate-styled.jpg",
    badges: ["bestseller"],
  },
  {
    slug: "t6",
    name: 'Yellow Dip Bowl 3"',
    price: 499,
    description: "Petite yellow scalloped dip bowl with honeycomb pattern. Perfect as a condiment or chutney bowl.",
    category: "Tableware",
    images: ["/products/yellow-dip-bowl.jpg", "/products/yellow-plate-styled.jpg"],
    image: "/products/yellow-dip-bowl.jpg",
    badges: [],
  },
  {
    slug: "t7",
    name: "Chip & Dip Platter - Indigo",
    price: 1599,
    originalPrice: 1999,
    description: "Artisan 7\" chip and dip platter in deep indigo glaze with hand-drawn geometric motifs. Features a built-in dip cup.",
    category: "Tableware",
    images: ["/products/chip-dip-blue.jpg", "/products/chip-dip-blue-styled.jpg"],
    image: "/products/chip-dip-blue.jpg",
    badges: ["sale"],
  },
  {
    slug: "t8",
    name: "Chip & Dip Platter - Cream",
    price: 1499,
    description: "Minimalist cream-glazed chip and dip platter with subtle dot texture and an integrated dip bowl. Clean and versatile.",
    category: "Tableware",
    images: ["/products/cream-chip-dip.jpg", "/products/cream-chip-dip-2.jpg", "/products/cream-chip-dip-styled.jpg"],
    image: "/products/cream-chip-dip.jpg",
    badges: ["new"],
  },
  {
    slug: "t9",
    name: "Cloud Trinket Tray",
    price: 699,
    description: "Dreamy baby-blue cloud-shaped ceramic tray with a sleeping face. Perfect for jewelry, keys, or bedside essentials.",
    category: "Tableware",
    images: ["/products/cloud-tray.jpg"],
    image: "/products/cloud-tray.jpg",
    badges: ["new"],
  },

  // Home & Living
  {
    slug: "h1",
    name: "Sunshine Bubble Vase",
    price: 1499,
    description: "Bold statement vase in vibrant yellow with a satisfying stacked-bubble silhouette. A sculptural piece that stands alone or with dried florals.",
    category: "Home & Living",
    images: ["/products/yellow-vase-1.jpg", "/products/yellow-vase-2.jpg"],
    image: "/products/yellow-vase-1.jpg",
    badges: ["bestseller", "new"],
  },
  {
    slug: "h2",
    name: "Blue Bag Vase - Planted",
    price: 1299,
    description: "Playful ceramic vase shaped like a handbag in powder blue. Use as a planter or a unique floral vessel.",
    category: "Home & Living",
    images: ["/products/blue-bag-vase-planted.jpg", "/products/blue-bag-vase.jpg"],
    image: "/products/blue-bag-vase-planted.jpg",
    badges: ["new"],
  },
  {
    slug: "h3",
    name: "Blue Bag Vase",
    price: 1199,
    description: "Iconic handbag-shaped ceramic vessel in glossy powder blue. A conversation piece for shelves and desktops.",
    category: "Home & Living",
    images: ["/products/blue-bag-vase.jpg", "/products/blue-bag-vase-planted.jpg"],
    image: "/products/blue-bag-vase.jpg",
    badges: [],
  },
  {
    slug: "h4",
    name: "Cheese Tissue Holder - Red",
    price: 999,
    description: "Quirky ceramic tissue holder styled like a block of cheese in bold red glaze. Keeps tissues handy in the most delightful way.",
    category: "Home & Living",
    images: ["/products/red-tissue-holder.jpg", "/products/tissue-holders.jpg"],
    image: "/products/red-tissue-holder.jpg",
    badges: ["bestseller"],
  },
  {
    slug: "h5",
    name: "Cheese Tissue Holder Set",
    price: 1799,
    description: "Duo set of ceramic cheese-block tissue holders in red and yellow. Whimsical, functional, and unmistakably Savaro.",
    category: "Home & Living",
    images: ["/products/tissue-holders.jpg", "/products/red-tissue-holder.jpg"],
    image: "/products/tissue-holders.jpg",
    badges: ["new"],
  },

  // Kitchenware
  {
    slug: "k1",
    name: "Scallop Condiment Set",
    price: 1199,
    description: "A charming set of scalloped ceramic condiment bowls perfect for spices, dips, and sauces. Mix and match colors for a vibrant kitchen table.",
    category: "Kitchenware",
    images: ["/products/yellow-dip-bowl.jpg", "/products/yellow-scallop-plate.jpg"],
    image: "/products/yellow-dip-bowl.jpg",
    badges: ["new"],
  },
  {
    slug: "k2",
    name: "Artisan Chip & Dip Board",
    price: 1799,
    description: "Handcrafted ceramic chip and dip serving board with a generous bowl for dips. Perfect for hosting and entertaining.",
    category: "Kitchenware",
    images: ["/products/cream-chip-dip-styled.jpg", "/products/cream-chip-dip.jpg"],
    image: "/products/cream-chip-dip-styled.jpg",
    badges: ["bestseller"],
  },

  // Gifting
  {
    slug: "g1",
    name: "Bada Bhai Gift Set",
    price: 1299,
    description: "The perfect gift for a big brother — Bada Bhai Mug + Cloud Trinket Tray, beautifully packaged.",
    category: "Gifting",
    images: ["/products/bada-bhai-mug-styled.jpg"],
    image: "/products/bada-bhai-mug-styled.jpg",
    badges: ["bestseller"],
  },
  {
    slug: "g2",
    name: "Home Warmth Gift Box",
    price: 2699,
    description: "Sunshine Bubble Vase + Cheese Tissue Holder. The ultimate housewarming gift, wrapped in sustainable kraft paper.",
    category: "Gifting",
    images: ["/products/yellow-vase-1.jpg"],
    image: "/products/yellow-vase-1.jpg",
    badges: [],
  },
  {
    slug: "g3",
    name: "Table Essentials Set",
    price: 2299,
    description: "Good Day Toast Plate (Blue + Orange) + Yellow Dip Bowl. A cheerful table starter set.",
    category: "Gifting",
    images: ["/products/good-day-plate-1.jpg"],
    image: "/products/good-day-plate-1.jpg",
    badges: ["new"],
  },

  // Sale
  {
    slug: "s1",
    name: "Teal Wave Platter - Sale",
    price: 1499,
    originalPrice: 1899,
    description: "Our best-selling teal oval platter at a special price. Hand-glazed with fluid wave edges. Limited stock.",
    category: "Sale",
    images: ["/products/teal-plate-2.jpg", "/products/teal-plate.jpg"],
    image: "/products/teal-plate-2.jpg",
    badges: ["sale"],
  },
];

async function seed() {
  console.log("Seeding products...");
  await db.execute(sql`TRUNCATE TABLE products RESTART IDENTITY`);
  for (const product of products) {
    await db.insert(productsTable).values(product).onConflictDoUpdate({
      target: productsTable.slug,
      set: {
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice ?? null,
        description: product.description,
        category: product.category,
        image: product.image,
        images: product.images,
        badges: product.badges,
      },
    });
  }
  console.log(`Seeded ${products.length} products.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
