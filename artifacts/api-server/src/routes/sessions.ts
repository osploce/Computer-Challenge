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

const LEVEL_ORDER = [
  "osmosmjerka","memory","vjesala","razvrstavanje","krizaljka",
  "utrka","kviz","pacman","milionar","escape_room",
];

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

interface Participant {
  playerId: string;
  nickname: string;
  score: number;
  levelsPlayed: number[]; // currentLevelIdx values already submitted by this player
}

interface SessionMetadata {
  currentLevelIdx: number;
  levelOrder: string[];
  levelFinishers: string[];  // playerIds who finished current level
  firstFinisher: string | null; // nickname of first finisher current level
  finished: boolean;
  levelTimes: Record<string, number>; // levelId -> elapsed seconds of first finisher
}

function serialize(session: typeof sessionsTable.$inferSelect) {
  const meta = (session.metadata || {}) as Partial<SessionMetadata>;
  return {
    ...session,
    participants: session.participants as Participant[],
    metadata: {
      currentLevelIdx: meta.currentLevelIdx ?? 0,
      levelOrder: meta.levelOrder ?? LEVEL_ORDER,
      levelFinishers: meta.levelFinishers ?? [],
      firstFinisher: meta.firstFinisher ?? null,
      finished: meta.finished ?? false,
      levelTimes: meta.levelTimes ?? {},
    } satisfies SessionMetadata,
    createdAt: session.createdAt.toISOString(),
  };
}

router.post("/sessions", async (req, res) => {
  const { hostPlayerId, hostNickname, level } = req.body;
  if (!hostPlayerId || !hostNickname || !level) {
    return res.status(400).json({ error: "hostPlayerId, hostNickname, and level are required" });
  }

  const id = randomUUID();
  const code = generateCode();
  const participants: Participant[] = [{ playerId: hostPlayerId, nickname: hostNickname, score: 0, levelsPlayed: [] }];
  const metadata: SessionMetadata = {
    currentLevelIdx: 0,
    levelOrder: LEVEL_ORDER,
    levelFinishers: [],
    firstFinisher: null,
    finished: false,
    levelTimes: {},
  };

  const [session] = await db
    .insert(sessionsTable)
    .values({ id, code, level: LEVEL_ORDER[0], status: "waiting", participants, metadata })
    .returning();

  return res.status(201).json(serialize(session));
});

router.get("/sessions/:sessionCode", async (req, res) => {
  const params = GetSessionParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid params" });

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.code, params.data.sessionCode));

  if (!session) return res.status(404).json({ error: "Session not found" });
  return res.json(serialize(session));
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
  const updatedParticipants: Participant[] = alreadyIn
    ? participants
    : [...participants, { playerId: body.data.playerId, nickname: body.data.nickname, score: 0, levelsPlayed: [] }];

  const [updated] = await db
    .update(sessionsTable)
    .set({ participants: updatedParticipants, status: "active" })
    .where(eq(sessionsTable.code, params.data.sessionCode))
    .returning();

  return res.json(serialize(updated));
});

// Called when a player finishes a level
router.post("/sessions/:sessionCode/level-complete", async (req, res) => {
  const { sessionCode } = req.params;
  const { playerId, points, elapsedSeconds } = req.body;
  if (!playerId || points === undefined) {
    return res.status(400).json({ error: "playerId and points are required" });
  }

  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.code, sessionCode));

  if (!session) return res.status(404).json({ error: "Session not found" });

  const participants = (session.participants as Participant[]) || [];
  const meta = ((session.metadata || {}) as Partial<SessionMetadata>);
  const currentLevelIdx = meta.currentLevelIdx ?? 0;
  const levelOrder = meta.levelOrder ?? LEVEL_ORDER;
  const levelFinishers = meta.levelFinishers ?? [];
  const levelTimes = meta.levelTimes ?? {};

  // Prevent replay — if this player already submitted for this level index, reject
  const thisPlayer = participants.find((p) => p.playerId === playerId);
  if (thisPlayer?.levelsPlayed?.includes(currentLevelIdx)) {
    return res.status(409).json({ error: "Already submitted for this level" });
  }

  // Record finisher
  const newFinishers = [...levelFinishers, playerId];
  const participant = participants.find((p) => p.playerId === playerId);
  const firstFinisher = meta.firstFinisher ?? (participant?.nickname ?? "Igrač");
  const newLevelTimes = meta.firstFinisher ? levelTimes : { ...levelTimes, [levelOrder[currentLevelIdx]]: elapsedSeconds ?? 0 };

  // Update player score + mark level as played
  const updatedParticipants: Participant[] = participants.map((p) =>
    p.playerId === playerId
      ? { ...p, score: p.score + points, levelsPlayed: [...(p.levelsPlayed ?? []), currentLevelIdx] }
      : p
  );

  // Check if all players have now finished
  const allFinished = updatedParticipants.every((p) => (p.levelsPlayed ?? []).includes(currentLevelIdx));
  const nextLevelIdx = currentLevelIdx + 1;
  const sessionFinished = allFinished && nextLevelIdx >= levelOrder.length;

  const newMeta: SessionMetadata = {
    currentLevelIdx: allFinished ? nextLevelIdx : currentLevelIdx,
    levelOrder,
    levelFinishers: allFinished ? [] : newFinishers,
    firstFinisher: allFinished ? null : firstFinisher,
    finished: sessionFinished,
    levelTimes: newLevelTimes,
  };

  const [updated] = await db
    .update(sessionsTable)
    .set({
      participants: updatedParticipants,
      metadata: newMeta,
      level: levelOrder[allFinished ? nextLevelIdx : currentLevelIdx] ?? levelOrder[levelOrder.length - 1],
      status: sessionFinished ? "finished" : "active",
    })
    .where(eq(sessionsTable.code, sessionCode))
    .returning();

  return res.json(serialize(updated));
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

  return res.json(serialize(updated));
});

export default router;
