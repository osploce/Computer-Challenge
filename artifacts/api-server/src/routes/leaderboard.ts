import { Router } from "express";
import { db, playersTable } from "@workspace/db";
import { desc, gt } from "drizzle-orm";

const router = Router();

router.get("/leaderboard", async (req, res) => {
  const players = await db
    .select()
    .from(playersTable)
    .where(gt(playersTable.totalScore, 0))
    .orderBy(desc(playersTable.totalScore))
    .limit(50);

  const leaderboard = players.map((player, index) => ({
    rank: index + 1,
    playerId: player.id,
    nickname: player.nickname,
    totalScore: player.totalScore,
    completedLevels: ((player.completedLevels as string[]) || []).length,
  }));

  return res.json(leaderboard);
});

export default router;
