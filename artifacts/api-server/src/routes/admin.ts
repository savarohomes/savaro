import { Router, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import { productsTable, ordersTable } from "@workspace/db";
import { eq, desc, count, sum } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function signingSecret() {
  return process.env.ADMIN_PASSWORD ?? "savaro-admin-fallback-secret-2024";
}

function createToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ username, exp: Date.now() + 24 * 60 * 60 * 1000 })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot === -1) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", signingSecret()).update(payload).digest("base64url");
  if (expected !== sig) return null;
  try {
    const { username, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!username || Date.now() > exp) return null;
    return username as string;
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token || !verifyToken(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

router.post("/admin/login", (req, res) => {
  const { username, password } = req.body;
  const validUser = process.env.ADMIN_USERNAME || "admin";
  const validPass = process.env.ADMIN_PASSWORD || "savaro2024";
  if (username === validUser && password === validPass) {
    return res.json({ token: createToken(username), username });
  }
  res.status(401).json({ error: "Invalid credentials" });
});

router.post("/admin/logout", (_req, res) => {
  res.json({ success: true });
});

router.get("/admin/dashboard", requireAdmin, async (_req, res) => {
  try {
    const [productCount] = await db.select({ count: count() }).from(productsTable);
    const [orderCount] = await db.select({ count: count() }).from(ordersTable);
    const [pendingCount] = await db
      .select({ count: count() })
      .from(ordersTable)
      .where(eq(ordersTable.status, "processing"));
    const [revenue] = await db
      .select({ total: sum(ordersTable.total) })
      .from(ordersTable);
    const recentOrders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(5);
    res.json({
      products: productCount.count,
      orders: orderCount.count,
      pending: pendingCount.count,
      revenue: Number(revenue.total ?? 0),
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
});

router.get("/admin/orders", requireAdmin, async (_req, res) => {
  try {
    const orders = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt));
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

router.put("/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowed = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });
    const [order] = await db
      .update(ordersTable)
      .set({ status })
      .where(eq(ordersTable.id, id))
      .returning();
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to update order status" });
  }
});

router.get("/admin/products", requireAdmin, async (_req, res) => {
  try {
    const products = await db.select().from(productsTable).orderBy(productsTable.id);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.post("/admin/products", requireAdmin, async (req, res) => {
  try {
    const { slug, name, price, originalPrice, description, category, image, images, badges } = req.body;
    const [product] = await db.insert(productsTable).values({
      slug, name, price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      description, category, image,
      images: images ?? [],
      badges: badges ?? [],
    }).returning();
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

router.put("/admin/products/:slug", requireAdmin, async (req, res) => {
  try {
    const { name, price, originalPrice, description, category, image, images, badges } = req.body;
    const [product] = await db
      .update(productsTable)
      .set({
        name, price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : null,
        description, category, image,
        images: images ?? [],
        badges: badges ?? [],
      })
      .where(eq(productsTable.slug, req.params.slug))
      .returning();
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

router.delete("/admin/products/:slug", requireAdmin, async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.slug, req.params.slug));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;
