import { pgTable, text, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sessionsTable = pgTable("game_sessions", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  level: text("level").notNull(),
  status: text("status").notNull().default("waiting"),
  participants: jsonb("participants").notNull().default([]),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ createdAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type GameSession = typeof sessionsTable.$inferSelect;
