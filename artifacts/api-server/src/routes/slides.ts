import { Router } from "express";
import { db } from "@workspace/db";
import { heroSlidesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "./admin-middleware";

const router = Router();

router.get("/slides", async (_req, res) => {
  try {
    const slides = await db
      .select()
      .from(heroSlidesTable)
      .where(eq(heroSlidesTable.active, true))
      .orderBy(asc(heroSlidesTable.sortOrder));
    res.json(slides);
  } catch {
    res.status(500).json({ error: "Failed to fetch slides" });
  }
});

router.get("/admin/slides", requireAdmin, async (_req, res) => {
  try {
    const slides = await db
      .select()
      .from(heroSlidesTable)
      .orderBy(asc(heroSlidesTable.sortOrder));
    res.json(slides);
  } catch {
    res.status(500).json({ error: "Failed to fetch slides" });
  }
});

router.post("/admin/slides", requireAdmin, async (req, res) => {
  try {
    const { imageUrl, title, subtitle, buttonLabel, buttonLink, sortOrder, active } = req.body;
    const [slide] = await db.insert(heroSlidesTable).values({
      imageUrl, title: title ?? "", subtitle: subtitle ?? "",
      buttonLabel: buttonLabel ?? "Shop Collection",
      buttonLink: buttonLink ?? "/shop",
      sortOrder: sortOrder ?? 0,
      active: active ?? true,
    }).returning();
    res.json(slide);
  } catch {
    res.status(500).json({ error: "Failed to create slide" });
  }
});

router.put("/admin/slides/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { imageUrl, title, subtitle, buttonLabel, buttonLink, sortOrder, active } = req.body;
    const [slide] = await db
      .update(heroSlidesTable)
      .set({ imageUrl, title, subtitle, buttonLabel, buttonLink, sortOrder, active })
      .where(eq(heroSlidesTable.id, id))
      .returning();
    if (!slide) return res.status(404).json({ error: "Slide not found" });
    res.json(slide);
  } catch {
    res.status(500).json({ error: "Failed to update slide" });
  }
});

router.delete("/admin/slides/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(heroSlidesTable).where(eq(heroSlidesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete slide" });
  }
});

export default router;
