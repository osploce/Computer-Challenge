import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCreateSession, useGetSession, useJoinSession } from "@workspace/api-client-react";
import { usePlayerStore } from "@/hooks/use-player";
import { LEVELS } from "@/data/game-content";
import { Users, ArrowLeft, Copy, Play, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Multiplayer() {
  const [, setLocation] = useLocation();
  const { playerId, nickname } = usePlayerStore();
  const [mode, setMode] = useState<"menu" | "create" | "join" | "lobby">("menu");
  const [selectedLevel, setSelectedLevel] = useState(LEVELS[0].id);
  const [joinCode, setJoinCode] = useState("");
  const [sessionCode, setSessionCode] = useState("");
  const [copied, setCopied] = useState(false);

  const createSession = useCreateSession();
  const joinSession = useJoinSession();
  const { data: session, refetch } = useGetSession(sessionCode, {
    query: {
      enabled: !!sessionCode,
      refetchInterval: 3000,
      queryKey: [`/api/sessions/${sessionCode}`],
    },
  });

  if (!playerId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Moraš se prijaviti prvo.</p>
          <Button onClick={() => setLocation("/")}>Prijava</Button>
        </div>
      </div>
    );
  }

  const handleCreate = () => {
    createSession.mutate(
      { data: { hostPlayerId: playerId, hostNickname: nickname ?? "Gost", level: selectedLevel } },
      {
        onSuccess: (s) => {
          setSessionCode(s.code);
          setMode("lobby");
        },
      }
    );
  };

  const handleJoin = () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    setSessionCode(code);
    joinSession.mutate(
      { sessionCode: code, data: { playerId, nickname: nickname ?? "Gost" } },
      {
        onSuccess: () => {
          setMode("lobby");
          refetch();
        },
      }
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sessionCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleStartGame = () => {
    setLocation(`/game/${session?.level ?? selectedLevel}?session=${sessionCode}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" onClick={() => mode === "menu" ? setLocation("/lobby") : setMode("menu")} className="gap-2 font-bold">
            <ArrowLeft className="w-4 h-4" />
            Natrag
          </Button>
        </div>

        {mode === "menu" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="text-center mb-8">
              <Users className="w-16 h-16 text-primary mx-auto mb-4" />
              <h1 className="text-3xl font-display font-black text-white">Multiplayer</h1>
              <p className="text-muted-foreground mt-2">Igraj se s prijateljima!</p>
            </div>

            <Button
              className="w-full h-16 text-xl font-black rounded-2xl"
              onClick={() => setMode("create")}
            >
              Stvori sobu
            </Button>
            <Button
              variant="outline"
              className="w-full h-16 text-xl font-black rounded-2xl border-secondary/50 text-secondary hover:bg-secondary/10"
              onClick={() => setMode("join")}
            >
              Pridruzi se
            </Button>
          </motion.div>
        )}

        {mode === "create" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <h2 className="text-2xl font-display font-black text-white mb-6">Odaberi razinu</h2>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {LEVELS.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setSelectedLevel(level.id)}
                  className={`p-3 rounded-xl border text-left transition-all font-bold text-sm ${
                    selectedLevel === level.id
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-border/50 bg-card/50 text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {level.name}
                </button>
              ))}
            </div>
            <Button
              className="w-full h-14 text-lg font-black rounded-2xl"
              onClick={handleCreate}
              disabled={createSession.isPending}
            >
              {createSession.isPending ? "Stvaranje..." : "Stvori sobu"}
            </Button>
          </motion.div>
        )}

        {mode === "join" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <h2 className="text-2xl font-display font-black text-white mb-6">Unesi kod sobe</h2>
            <Input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="ABCDEF"
              className="h-14 text-center text-2xl font-black tracking-widest bg-card border-primary/40"
              maxLength={6}
            />
            <Button
              className="w-full h-14 text-lg font-black rounded-2xl"
              onClick={handleJoin}
              disabled={joinSession.isPending || joinCode.length < 4}
            >
              {joinSession.isPending ? "Pridruziujem..." : "Pridruzi se"}
            </Button>
          </motion.div>
        )}

        {mode === "lobby" && session && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-display font-black text-white">Cekaonicа</h2>
              <p className="text-muted-foreground mt-1">
                Razina: {LEVELS.find((l) => l.id === session.level)?.name}
              </p>
            </div>

            <div className="bg-card/80 border border-primary/30 rounded-2xl p-4">
              <p className="text-xs text-muted-foreground uppercase font-bold mb-2">Kod sobe</p>
              <div className="flex items-center justify-between gap-3">
                <p className="text-3xl font-black text-primary tracking-widest">{sessionCode}</p>
                <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2">
                  {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Kopirano!" : "Kopiraj"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-bold">Igrači</p>
              {session.participants.map((p) => (
                <div key={p.playerId} className="flex items-center justify-between p-3 bg-card/60 border border-border/30 rounded-xl">
                  <span className="font-bold text-white">{p.nickname}</span>
                  <span className="text-primary font-black">{p.score} bod.</span>
                </div>
              ))}
            </div>

            <Button
              className="w-full h-14 text-xl font-black rounded-2xl gap-2"
              onClick={handleStartGame}
            >
              <Play className="w-5 h-5 fill-current" />
              Kreni s igrom!
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
