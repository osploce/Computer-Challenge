import { pgTable, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playersTable = pgTable("players", {
  id: text("id").primaryKey(),
  nickname: text("nickname").notNull(),
  totalScore: integer("total_score").notNull().default(0),
  levelScores: jsonb("level_scores").notNull().default({}),
  completedLevels: jsonb("completed_levels").notNull().default([]),
  earnedDiploma: boolean("earned_diploma").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPlayerSchema = createInsertSchema(playersTable).omit({ createdAt: true });
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof playersTable.$inferSelect;
