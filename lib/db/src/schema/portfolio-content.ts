import type { PortfolioContent } from "@workspace/portfolio-content";
import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const portfolioContentTable = sqliteTable("portfolio_content", {
  id: text("id").primaryKey(),
  content: text("content", { mode: "json" }).$type<PortfolioContent>().notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});
