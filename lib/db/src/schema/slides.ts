import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const heroSlidesTable = pgTable("hero_slides", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  title: text("title").notNull().default(""),
  subtitle: text("subtitle").notNull().default(""),
  buttonLabel: text("button_label").notNull().default("Shop Collection"),
  buttonLink: text("button_link").notNull().default("/shop"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type HeroSlide = typeof heroSlidesTable.$inferSelect;
