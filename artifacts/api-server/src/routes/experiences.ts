import { Router } from "express";
import { db } from "@workspace/db";
import { experiencesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "./admin-middleware";

const router = Router();

router.get("/experiences", async (_req, res) => {
  try {
    const items = await db.select().from(experiencesTable)
      .where(eq(experiencesTable.status, "published"))
      .orderBy(desc(experiencesTable.publishedAt));
    res.json(items);
  } catch { res.status(500).json({ error: "Failed to fetch experiences" }); }
});

router.get("/experiences/:slug", async (req, res) => {
  try {
    const [item] = await db.select().from(experiencesTable)
      .where(eq(experiencesTable.slug, req.params.slug));
    if (!item || item.status !== "published") return res.status(404).json({ error: "Not found" });
    res.json(item);
  } catch { res.status(500).json({ error: "Failed to fetch experience" }); }
});

router.get("/admin/experiences", requireAdmin, async (_req, res) => {
  try {
    const items = await db.select().from(experiencesTable).orderBy(desc(experiencesTable.createdAt));
    res.json(items);
  } catch { res.status(500).json({ error: "Failed to fetch experiences" }); }
});

router.post("/admin/experiences", requireAdmin, async (req, res) => {
  try {
    const { slug, title, excerpt, content, coverImage, location, eventDate, status } = req.body;
    if (!slug || !title) return res.status(400).json({ error: "Slug and title are required." });
    const now = new Date();
    const [item] = await db.insert(experiencesTable).values({
      slug, title, excerpt: excerpt ?? "", content: content ?? "",
      coverImage: coverImage ?? "", location: location ?? "", eventDate: eventDate ?? "",
      status: status ?? "draft",
      publishedAt: status === "published" ? now : null,
      updatedAt: now,
    }).returning();
    res.json(item);
  } catch (e: any) {
    if (e?.constraint === "experiences_slug_unique") return res.status(400).json({ error: "Slug already exists." });
    res.status(500).json({ error: "Failed to create experience" });
  }
});

router.put("/admin/experiences/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { slug, title, excerpt, content, coverImage, location, eventDate, status } = req.body;
    const existing = await db.select().from(experiencesTable).where(eq(experiencesTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "Not found" });
    const wasPublished = existing[0].status === "published";
    const now = new Date();
    const [item] = await db.update(experiencesTable).set({
      slug, title, excerpt, content, coverImage, location, eventDate, status,
      publishedAt: status === "published" && !wasPublished ? now : existing[0].publishedAt,
      updatedAt: now,
    }).where(eq(experiencesTable.id, id)).returning();
    res.json(item);
  } catch { res.status(500).json({ error: "Failed to update experience" }); }
});

router.delete("/admin/experiences/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(experiencesTable).where(eq(experiencesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch { res.status(500).json({ error: "Failed to delete experience" }); }
});

export default router;
