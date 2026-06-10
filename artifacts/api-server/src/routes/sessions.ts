import { Router } from "express";
import { db, sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import {
  GetSessionParams,
  JoinSessionParams,
  JoinSessionBody,
  SubmitSessionScoreParams,
  SubmitSessionScoreBody,
} from "@workspace/api-zod";

const router = Router();

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

interface Participant {
  playerId: string;
  nickname: string;
  score: number;
}

router.post("/sessions", async (req, res) => {
  const { hostPlayerId, hostNickname, level } = req.body;
  if (!hostPlayerId || !hostNickname || !level) {
    return res.status(400).json({ error: "hostPlayerId, hostNickname, and level are required" });
  }

  const id = randomUUID();
  const code = generateCode();
  const participants: Participant[] = [{ playerId: hostPlayerId, nickname: hostNickname, score: 0 }];

  const [session] = await db
    .insert(sessionsTable)
    .values({ id, code, level, status: "waiting", participants })
    .returning();

  return res.status(201).json({
    ...session,
    participants: session.participants as Participant[],
    createdAt: session.createdAt.toISOString(),
  });
});

router.get("/sessions/:sessionCode", async (req, res) => {
  const params = GetSessionParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.code, params.data.sessionCode));

  if (!session) return res.status(404).json({ error: "Session not found" });

  return res.json({
    ...session,
    participants: session.participants as Participant[],
    createdAt: session.createdAt.toISOString(),
  });
});

router.post("/sessions/:sessionCode/join", async (req, res) => {
  const params = JoinSessionParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const body = JoinSessionBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid body" });

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.code, params.data.sessionCode));

  if (!session) return res.status(404).json({ error: "Session not found" });

  const participants = (session.participants as Participant[]) || [];
  const alreadyIn = participants.some((p) => p.playerId === body.data.playerId);
  const updatedParticipants = alreadyIn
    ? participants
    : [...participants, { playerId: body.data.playerId, nickname: body.data.nickname, score: 0 }];

  const [updated] = await db
    .update(sessionsTable)
    .set({ participants: updatedParticipants, status: "active" })
    .where(eq(sessionsTable.code, params.data.sessionCode))
    .returning();

  return res.json({
    ...updated,
    participants: updated.participants as Participant[],
    createdAt: updated.createdAt.toISOString(),
  });
});

router.post("/sessions/:sessionCode/score", async (req, res) => {
  const params = SubmitSessionScoreParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const body = SubmitSessionScoreBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid body" });

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.code, params.data.sessionCode));

  if (!session) return res.status(404).json({ error: "Session not found" });

  const participants = (session.participants as Participant[]) || [];
  const updatedParticipants = participants.map((p) =>
    p.playerId === body.data.playerId ? { ...p, score: p.score + body.data.points } : p
  );

  const [updated] = await db
    .update(sessionsTable)
    .set({ participants: updatedParticipants })
    .where(eq(sessionsTable.code, params.data.sessionCode))
    .returning();

  return res.json({
    ...updated,
    participants: updated.participants as Participant[],
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;
