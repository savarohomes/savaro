import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable } from "@workspace/db";
import { eq, or, like, sql } from "drizzle-orm";

const router = Router();

router.get("/products", async (req, res) => {
  try {
    const { category } = req.query as { category?: string };

    let products;
    if (!category || category === "All") {
      products = await db.select().from(productsTable).orderBy(productsTable.id);
    } else if (category === "Sale") {
      products = await db
        .select()
        .from(productsTable)
        .where(
          or(
            sql`${productsTable.badges} @> ARRAY['sale']::text[]`,
            sql`${productsTable.originalPrice} IS NOT NULL`
          )
        )
        .orderBy(productsTable.id);
    } else {
      products = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.category, category))
        .orderBy(productsTable.id);
    }

    res.json(products);
  } catch (err) {
    console.error("GET /products error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.get("/products/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.slug, slug));

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    console.error("GET /products/:slug error:", err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

export default router;
