import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Users, Clock, CheckCircle2, Loader2 } from "lucide-react";
import { usePlayerStore } from "@/hooks/use-player";
import { useSubmitScore } from "@workspace/api-client-react";
import { useGameTimer, formatTime } from "@/hooks/use-game-timer";
import { KvizGame } from "@/games/kviz";
import { MemoryGame } from "@/games/memory";
import { VjesalaGame } from "@/games/vjesala";
import { RazvrstavanjGame } from "@/games/razvrstavanje";
import { KrizaljkaGame } from "@/games/krizaljka";
import { UtrkaGame } from "@/games/utrka";
import { OsmosmjerkaGame } from "@/games/osmosmjerka";
import { PacmanGame } from "@/games/pacman";
import { MilionarGame } from "@/games/milionar";
import { EscapeRoomGame } from "@/games/escape-room";

const LEVEL_ORDER = [
  "osmosmjerka","memory","vjesala","razvrstavanje","krizaljka",
  "utrka","kviz","pacman","milionar","escape_room",
];

interface Participant { playerId: string; nickname: string; score: number; levelsPlayed?: number[]; }
interface SessionMetadata {
  currentLevelIdx: number;
  levelOrder: string[];
  levelFinishers: string[];
  firstFinisher: string | null;
  finished: boolean;
}
interface SessionData {
  code: string;
  status: string;
  participants: Participant[];
  metadata: SessionMetadata;
}

export default function Game() {
  const { level } = useParams<{ level: string }>();
  const [, setLocation] = useLocation();
  const sessionCode = new URLSearchParams(window.location.search).get("session") ?? null;
  const isMultiplayer = !!sessionCode;

  const { playerId } = usePlayerStore();
  const submitScore = useSubmitScore();

  const [paused, setPaused] = useState(false);
  const { elapsed, reset: resetTimer } = useGameTimer(paused);

  // Multiplayer state
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [waitingForOthers, setWaitingForOthers] = useState(false);
  const [myLevelScore, setMyLevelScore] = useState<number | null>(null);
  const [myLevelTime, setMyLevelTime] = useState<number | null>(null);
  const [firstFinisherMsg, setFirstFinisherMsg] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevLevelIdxRef = useRef<number>(-1);
  const submittedRef = useRef(false);

  // Reset on level change
  useEffect(() => {
    setPaused(false);
    resetTimer();
    setWaitingForOthers(false);
    setMyLevelScore(null);
    setMyLevelTime(null);
    setFirstFinisherMsg(null);
    submittedRef.current = false;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  // Poll session in multiplayer mode
  useEffect(() => {
    if (!isMultiplayer || !sessionCode) return;
    const fetchSession = async () => {
      try {
        const r = await fetch(`/api/sessions/${sessionCode}`);
        if (!r.ok) return;
        const data: SessionData = await r.json();
        setSessionData(data);
        const meta = data.metadata;
        const prevIdx = prevLevelIdxRef.current;
        if (prevIdx >= 0 && meta.currentLevelIdx > prevIdx) {
          const nextLevel = (meta.levelOrder ?? LEVEL_ORDER)[meta.currentLevelIdx];
          if (nextLevel) {
            setFirstFinisherMsg(null);
            setWaitingForOthers(false);
            setLocation(`/game/${nextLevel}?session=${sessionCode}`);
          }
        }
        if (meta.firstFinisher && waitingForOthers && !firstFinisherMsg) {
          setFirstFinisherMsg(`🏆 ${meta.firstFinisher} je prvi/a završio/la!`);
        }
        if (meta.finished) {
          clearInterval(pollRef.current!);
          setWaitingForOthers(false);
          setTimeout(() => setLocation("/leaderboard"), 2000);
        }
        prevLevelIdxRef.current = meta.currentLevelIdx;
      } catch {}
    };
    fetchSession();
    pollRef.current = setInterval(fetchSession, 2000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMultiplayer, sessionCode]);

  const handleScoreAndReturn = useCallback((points: number, completed: boolean) => {
    if (!playerId) return;
    if (isMultiplayer && sessionCode) {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setMyLevelScore(points);
      setMyLevelTime(elapsed);
      fetch(`/api/sessions/${sessionCode}/level-complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, points, elapsedSeconds: elapsed }),
      }).then(async (r) => {
        if (!r.ok) return;
        const data: SessionData = await r.json();
        setSessionData(data);
        if (data.metadata.firstFinisher) {
          setFirstFinisherMsg(`🏆 ${data.metadata.firstFinisher} je prvi/a završio/la!`);
        }
      }).catch(() => {});
      setWaitingForOthers(true);
    } else {
      submitScore.mutate({ playerId, data: { level: level ?? "", points, completed } }, { onSuccess: () => {} });
      setTimeout(() => setLocation("/lobby"), 3000);
    }
  }, [playerId, isMultiplayer, sessionCode, elapsed, submitScore, level, setLocation]);

  if (!playerId) { setLocation("/"); return null; }

  const onPauseToggle = () => setPaused((p) => !p);
  const gameProps = { onScore: handleScoreAndReturn, paused, onPauseToggle, elapsed };

  const renderGame = () => {
    switch (level) {
      case "kviz":          return <KvizGame {...gameProps} />;
      case "memory":        return <MemoryGame {...gameProps} />;
      case "vjesala":       return <VjesalaGame {...gameProps} />;
      case "razvrstavanje": return <RazvrstavanjGame {...gameProps} />;
      case "krizaljka":     return <KrizaljkaGame {...gameProps} />;
      case "utrka":         return <UtrkaGame {...gameProps} />;
      case "osmosmjerka":   return <OsmosmjerkaGame {...gameProps} />;
      case "pacman":        return <PacmanGame {...gameProps} />;
      case "milionar":      return <MilionarGame {...gameProps} />;
      case "escape_room":   return <EscapeRoomGame {...gameProps} />;
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-muted-foreground text-xl font-bold mb-4">Razina nije pronađena: {level}</p>
              <button onClick={() => setLocation("/lobby")} className="bg-primary text-primary-foreground font-black px-6 py-3 rounded-xl">
                Natrag na razine
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {renderGame()}

      <AnimatePresence>
        {waitingForOthers && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-6 p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-card border border-border/50 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              {firstFinisherMsg
                ? <p className="text-yellow-400 font-black text-lg mb-3">{firstFinisherMsg}</p>
                : <Loader2 className="w-10 h-10 text-primary mx-auto mb-4 animate-spin" />
              }
              <h2 className="text-2xl font-display font-black text-foreground mb-1">Čekaš ostale igrače…</h2>
              {myLevelScore !== null && (
                <div className="flex items-center justify-center gap-3 my-4">
                  <div className="flex items-center gap-2 bg-primary/20 rounded-xl px-4 py-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    <span className="font-black text-primary text-xl">{myLevelScore} bod.</span>
                  </div>
                  {myLevelTime !== null && (
                    <div className="flex items-center gap-2 bg-muted/30 rounded-xl px-4 py-2">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <span className="font-bold text-muted-foreground">{formatTime(myLevelTime)}</span>
                    </div>
                  )}
                </div>
              )}
              {sessionData && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs text-muted-foreground font-bold uppercase flex items-center gap-1 justify-center">
                    <Users className="w-3.5 h-3.5" /> Igrači
                  </p>
                  {sessionData.participants.map((p) => {
                    const done = sessionData.metadata.levelFinishers.includes(p.playerId) || p.playerId === playerId;
                    return (
                      <div key={p.playerId} className="flex items-center justify-between bg-muted/20 rounded-lg px-3 py-2">
                        <span className="font-bold text-sm">{p.nickname}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-primary font-black text-sm">{p.score} bod.</span>
                          {done
                            ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                            : <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
