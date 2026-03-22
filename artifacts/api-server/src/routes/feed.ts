import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";

const router = Router();

const STORE_URL = "https://www.savaro.in";

const CATEGORY_MAP: Record<string, string> = {
  "Mugs & Cups": "Home & Garden > Kitchen & Dining > Tableware > Drinkware",
  "Tableware": "Home & Garden > Kitchen & Dining > Tableware",
  "Kitchenware": "Home & Garden > Kitchen & Dining",
  "Home & Living": "Home & Garden > Decor",
  "Gifting": "Home & Garden > Decor > Decorative Accessories",
  "Sale": "Home & Garden > Decor",
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveImageUrl(image: string): string {
  if (image.startsWith("http")) return image;
  return `${STORE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

router.get("/feed/facebook", async (_req, res) => {
  try {
    const products = await db.select().from(productsTable).orderBy(productsTable.id);

    const items = products.map((p) => {
      const imageUrl = resolveImageUrl(p.image);
      const productUrl = `${STORE_URL}/product/${p.slug}`;
      const googleCategory = CATEGORY_MAP[p.category] ?? "Home & Garden > Decor";
      const isOnSale = p.originalPrice && p.originalPrice > p.price;

      return `    <item>
      <g:id>${escapeXml(p.slug)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(p.description)}</g:description>
      <g:link>${productUrl}</g:link>
      <g:image_link>${imageUrl}</g:image_link>
      <g:availability>in stock</g:availability>
      <g:condition>new</g:condition>
      <g:price>${isOnSale ? p.originalPrice!.toFixed(2) : p.price.toFixed(2)} INR</g:price>${isOnSale ? `\n      <g:sale_price>${p.price.toFixed(2)} INR</g:sale_price>` : ""}
      <g:brand>Savaro</g:brand>
      <g:google_product_category>${escapeXml(googleCategory)}</g:google_product_category>
      <g:product_type>${escapeXml(p.category)}</g:product_type>
    </item>`;
    }).join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Savaro — Home Ceramics</title>
    <link>${STORE_URL}</link>
    <description>Handcrafted home ceramics — mugs, tableware, gifting &amp; more from India.</description>
${items}
  </channel>
</rss>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    console.error("GET /feed/facebook error:", err);
    res.status(500).send("Failed to generate feed");
  }
});

export default router;
