import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCreateSession, useGetSession, useJoinSession } from "@workspace/api-client-react";
import { usePlayerStore } from "@/hooks/use-player";
import { Users, ArrowLeft, Copy, Play, CheckCircle, Home, LogIn, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Multiplayer() {
  const [, setLocation] = useLocation();
  const { playerId, nickname } = usePlayerStore();
  const [mode, setMode] = useState<"menu" | "create" | "join" | "waiting">("menu");
  const [roomName, setRoomName] = useState("");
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
          <p className="text-muted-foreground mb-4 text-lg font-bold">Moraš se prijaviti prvo.</p>
          <Button onClick={() => setLocation("/")}>Prijava</Button>
        </div>
      </div>
    );
  }

  const handleCreate = () => {
    createSession.mutate(
      { data: { hostPlayerId: playerId, hostNickname: nickname ?? "Gost", level: "osmosmjerka" } },
      {
        onSuccess: (s) => {
          setSessionCode(s.code);
          setMode("waiting");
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
          setMode("waiting");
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
    setLocation(`/game/${session?.level ?? "osmosmjerka"}?session=${sessionCode}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="flex items-center gap-2 mb-8">
          <Button variant="ghost" onClick={() => mode === "menu" ? setLocation("/lobby") : setMode("menu")} className="gap-2 font-bold text-base">
            <ArrowLeft className="w-5 h-5" />
            Natrag
          </Button>
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2 font-bold text-muted-foreground hover:text-foreground">
            <Home className="w-4 h-4" />
            Početna
          </Button>
        </div>

        {mode === "menu" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="text-center mb-8">
              <Users className="w-20 h-20 text-primary mx-auto mb-4" />
              <h1 className="text-4xl font-display font-black text-white">Multiplayer</h1>
              <p className="text-muted-foreground mt-2 text-lg font-bold">Igraj se s prijateljima!</p>
            </div>
            <Button className="w-full h-16 text-xl font-black rounded-2xl gap-3" onClick={() => setMode("create")}>
              <Plus className="w-6 h-6" /> Stvori sobu
            </Button>
            <Button
              variant="outline"
              className="w-full h-16 text-xl font-black rounded-2xl border-secondary/50 text-secondary hover:bg-secondary/10 gap-3"
              onClick={() => setMode("join")}
            >
              <LogIn className="w-6 h-6" /> Pridruži se
            </Button>
          </motion.div>
        )}

        {mode === "create" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <h2 className="text-3xl font-display font-black text-white mb-2">Stvori sobu</h2>
            <div className="space-y-2">
              <label className="text-base font-bold text-muted-foreground uppercase tracking-wider">Naziv sobe</label>
              <Input
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Moja soba"
                className="h-14 text-xl font-bold bg-background border-primary/40 text-center"
                maxLength={20}
              />
            </div>
            <p className="text-sm text-muted-foreground font-bold text-center">Igra se igra po redu razina od 1. do 10.</p>
            <Button
              className="w-full h-14 text-xl font-black rounded-2xl"
              onClick={handleCreate}
              disabled={createSession.isPending || !roomName.trim()}
            >
              {createSession.isPending ? "Stvaranje..." : "Stvori sobu"}
            </Button>
          </motion.div>
        )}

        {mode === "join" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <h2 className="text-3xl font-display font-black text-white mb-2">Pridruži se sobi</h2>
            <div className="space-y-2">
              <label className="text-base font-bold text-muted-foreground uppercase tracking-wider">Kod sobe</label>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ABCDEF"
                className="h-14 text-center text-2xl font-black tracking-widest bg-card border-primary/40"
                maxLength={6}
              />
            </div>
            <Button
              className="w-full h-14 text-xl font-black rounded-2xl gap-2"
              onClick={handleJoin}
              disabled={joinSession.isPending || joinCode.length < 4}
            >
              <LogIn className="w-5 h-5" />
              {joinSession.isPending ? "Pridruživanje..." : "Pridruži se"}
            </Button>
          </motion.div>
        )}

        {mode === "waiting" && session && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-display font-black text-white">Čekaonica</h2>
              {roomName && <p className="text-muted-foreground font-bold text-lg mt-1">{roomName}</p>}
            </div>

            <div className="bg-card/80 border border-primary/30 rounded-2xl p-5">
              <p className="text-sm text-muted-foreground uppercase font-bold mb-2">Kod sobe</p>
              <div className="flex items-center justify-between gap-3">
                <p className="text-4xl font-black text-primary tracking-widest">{sessionCode}</p>
                <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2 font-bold">
                  {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Kopirano!" : "Kopiraj"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground uppercase font-bold">Igrači ({session.participants.length})</p>
              {session.participants.map((p) => (
                <div key={p.playerId} className="flex items-center justify-between p-4 bg-card/60 border border-border/30 rounded-xl">
                  <span className="font-black text-white text-lg">{p.nickname}</span>
                  <span className="text-primary font-black text-base">{p.score} bod.</span>
                </div>
              ))}
            </div>

            <Button className="w-full h-16 text-xl font-black rounded-2xl gap-2" onClick={handleStartGame}>
              <Play className="w-5 h-5 fill-current" />
              Kreni s igrom!
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
