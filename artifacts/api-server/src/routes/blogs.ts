import { Router } from "express";
import { db } from "@workspace/db";
import { blogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "./admin-middleware";

const router = Router();

router.get("/blogs", async (_req, res) => {
  try {
    const blogs = await db.select().from(blogsTable)
      .where(eq(blogsTable.status, "published"))
      .orderBy(desc(blogsTable.publishedAt));
    res.json(blogs);
  } catch { res.status(500).json({ error: "Failed to fetch blogs" }); }
});

router.get("/blogs/:slug", async (req, res) => {
  try {
    const [blog] = await db.select().from(blogsTable)
      .where(eq(blogsTable.slug, req.params.slug));
    if (!blog || blog.status !== "published") return res.status(404).json({ error: "Not found" });
    res.json(blog);
  } catch { res.status(500).json({ error: "Failed to fetch blog" }); }
});

router.get("/admin/blogs", requireAdmin, async (_req, res) => {
  try {
    const blogs = await db.select().from(blogsTable).orderBy(desc(blogsTable.createdAt));
    res.json(blogs);
  } catch { res.status(500).json({ error: "Failed to fetch blogs" }); }
});

router.post("/admin/blogs", requireAdmin, async (req, res) => {
  try {
    const { slug, title, excerpt, content, coverImage, author, status } = req.body;
    if (!slug || !title) return res.status(400).json({ error: "Slug and title are required." });
    const now = new Date();
    const [blog] = await db.insert(blogsTable).values({
      slug, title, excerpt: excerpt ?? "", content: content ?? "",
      coverImage: coverImage ?? "", author: author ?? "Savaro",
      status: status ?? "draft",
      publishedAt: status === "published" ? now : null,
      updatedAt: now,
    }).returning();
    res.json(blog);
  } catch (e: any) {
    if (e?.constraint === "blogs_slug_unique") return res.status(400).json({ error: "Slug already exists." });
    res.status(500).json({ error: "Failed to create blog" });
  }
});

router.put("/admin/blogs/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { slug, title, excerpt, content, coverImage, author, status } = req.body;
    const existing = await db.select().from(blogsTable).where(eq(blogsTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "Not found" });
    const wasPublished = existing[0].status === "published";
    const now = new Date();
    const [blog] = await db.update(blogsTable).set({
      slug, title, excerpt, content, coverImage, author, status,
      publishedAt: status === "published" && !wasPublished ? now : existing[0].publishedAt,
      updatedAt: now,
    }).where(eq(blogsTable.id, id)).returning();
    res.json(blog);
  } catch { res.status(500).json({ error: "Failed to update blog" }); }
});

router.delete("/admin/blogs/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(blogsTable).where(eq(blogsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch { res.status(500).json({ error: "Failed to delete blog" }); }
});

export default router;
