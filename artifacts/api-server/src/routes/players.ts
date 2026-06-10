import { Router } from "express";
import { db, playersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import {
  GetPlayerParams,
  SubmitScoreParams,
  SubmitScoreBody,
  GetPlayerProgressParams,
} from "@workspace/api-zod";

const router = Router();

const ALL_LEVELS = [
  "osmosmjerka",
  "memory",
  "vjesala",
  "razvrstavanje",
  "krizaljka",
  "utrka",
  "kviz",
  "pacman",
  "milionar",
  "escape_room",
];

const BAD_WORDS = [
  "kurva","kurac","pička","picka","pizda","jebem","jebote","jebo","govno","sranje",
  "usrani","kreten","debil","šupak","supak","jebi","retard","idiot","glupan","budala",
  "fuck","shit","bitch","ass","pussy","cock","dick","cunt","whore","slut",
  "nigga","nigger","faggot","bastard","asshole","dumbass",
];

function containsBadWord(text: string): boolean {
  const lower = text.toLowerCase().replace(/[^a-zšđčćž0-9]/g, "");
  return BAD_WORDS.some((w) => lower.includes(w.replace(/[^a-zšđčćž]/g, "")));
}

router.post("/players", async (req, res) => {
  const { nickname } = req.body;
  if (!nickname || typeof nickname !== "string" || nickname.trim().length === 0) {
    return res.status(400).json({ error: "Nadimak je obavezan." });
  }
  const trimmed = nickname.trim();
  if (trimmed.length < 2) {
    return res.status(400).json({ error: "Nadimak mora imati najmanje 2 znaka." });
  }
  if (containsBadWord(trimmed)) {
    return res.status(400).json({ error: "Nadimak sadrži neprimjerene riječi. Molimo odaberi drugi nadimak." });
  }
  const id = randomUUID();
  const [player] = await db
    .insert(playersTable)
    .values({
      id,
      nickname: trimmed,
      totalScore: 0,
      levelScores: {},
      completedLevels: [],
      earnedDiploma: false,
    })
    .returning();

  return res.status(201).json({
    ...player,
    levelScores: player.levelScores as Record<string, number>,
    completedLevels: player.completedLevels as string[],
    createdAt: player.createdAt.toISOString(),
  });
});

router.get("/players/:playerId", async (req, res) => {
  const params = GetPlayerParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const [player] = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.id, params.data.playerId));

  if (!player) return res.status(404).json({ error: "Player not found" });

  return res.json({
    ...player,
    levelScores: player.levelScores as Record<string, number>,
    completedLevels: player.completedLevels as string[],
    createdAt: player.createdAt.toISOString(),
  });
});

router.post("/players/:playerId/scores", async (req, res) => {
  const params = SubmitScoreParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const body = SubmitScoreBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid body" });

  const [player] = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.id, params.data.playerId));

  if (!player) return res.status(404).json({ error: "Player not found" });

  const levelScores = (player.levelScores as Record<string, number>) || {};
  const completedLevels = (player.completedLevels as string[]) || [];

  const currentBest = levelScores[body.data.level] ?? 0;
  const newLevelScore = Math.max(currentBest, body.data.points);
  const updatedLevelScores = { ...levelScores, [body.data.level]: newLevelScore };

  const updatedCompleted =
    body.data.completed && !completedLevels.includes(body.data.level)
      ? [...completedLevels, body.data.level]
      : completedLevels;

  const totalScore = Object.values(updatedLevelScores).reduce((a, b) => a + b, 0);
  const earnedDiploma = ALL_LEVELS.every((l) => updatedCompleted.includes(l));

  const [updated] = await db
    .update(playersTable)
    .set({
      levelScores: updatedLevelScores,
      completedLevels: updatedCompleted,
      totalScore,
      earnedDiploma,
    })
    .where(eq(playersTable.id, params.data.playerId))
    .returning();

  return res.json({
    ...updated,
    levelScores: updated.levelScores as Record<string, number>,
    completedLevels: updated.completedLevels as string[],
    createdAt: updated.createdAt.toISOString(),
  });
});

router.get("/players/:playerId/progress", async (req, res) => {
  const params = GetPlayerProgressParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const [player] = await db
    .select()
    .from(playersTable)
    .where(eq(playersTable.id, params.data.playerId));

  if (!player) return res.status(404).json({ error: "Player not found" });

  const levelScores = (player.levelScores as Record<string, number>) || {};
  const completedLevels = (player.completedLevels as string[]) || [];

  const levels = ALL_LEVELS.map((level) => ({
    level,
    bestScore: levelScores[level] ?? 0,
    completed: completedLevels.includes(level),
    attempts: levelScores[level] !== undefined ? 1 : 0,
  }));

  const allCompleted = ALL_LEVELS.every((l) => completedLevels.includes(l));

  return res.json({
    playerId: player.id,
    levels,
    totalScore: player.totalScore,
    allCompleted,
  });
});

export default router;
