import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useCreatePlayer, useGetLeaderboard, useCreateSession, useJoinSession, useGetSession } from "@workspace/api-client-react";
import { usePlayerStore } from "@/hooks/use-player";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Trophy, Users, Play, Info, Plus, LogIn, Copy, CheckCircle, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type MultiMode = "menu" | "create" | "join" | "waiting";

function loadSavedSession() {
  try {
    const s = localStorage.getItem("multi_session");
    return s ? (JSON.parse(s) as { code: string; roomName: string }) : null;
  } catch { return null; }
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { playerId, nickname, setPlayerId, setPlayerNickname } = usePlayerStore();
  const [inputName, setInputName] = useState("");

  const savedSession = useMemo(loadSavedSession, []);
  const [multiMode, setMultiMode] = useState<MultiMode>(savedSession?.code ? "waiting" : "menu");
  const [multiOpen, setMultiOpen] = useState(false);
  const [roomName, setRoomName] = useState(savedSession?.roomName ?? "");
  const [joinCode, setJoinCode] = useState("");
  const [sessionCode, setSessionCode] = useState(savedSession?.code ?? "");
  const [copied, setCopied] = useState(false);

  const createPlayer = useCreatePlayer();
  const { data: leaderboard } = useGetLeaderboard();
  const createSession = useCreateSession();
  const joinSession = useJoinSession();
  const { data: session, refetch } = useGetSession(sessionCode, {
    query: {
      enabled: !!sessionCode,
      refetchInterval: 3000,
      queryKey: [`/api/sessions/${sessionCode}`],
    },
  });

  const persistSession = (code: string, name: string) => {
    localStorage.setItem("multi_session", JSON.stringify({ code, roomName: name }));
  };
  const clearSession = () => localStorage.removeItem("multi_session");

  const ensurePlayer = (cb: (id: string, nick: string) => void) => {
    const name = inputName.trim();
    if (!name) return;
    if (playerId && name === nickname) { cb(playerId, nickname!); return; }
    createPlayer.mutate({ data: { nickname: name } }, {
      onSuccess: (player) => {
        setPlayerId(player.id);
        setPlayerNickname(player.nickname);
        cb(player.id, player.nickname);
      }
    });
  };

  const handleSolo = (e: React.FormEvent) => {
    e.preventDefault();
    ensurePlayer(() => setLocation("/lobby"));
  };

  const handleOpenMulti = () => {
    setMultiMode(savedSession?.code ? "waiting" : "menu");
    setMultiOpen(true);
  };

  const handleCreateRoom = () => {
    if (!roomName.trim() || !inputName.trim()) return;
    ensurePlayer((pid, nick) => {
      createSession.mutate(
        { data: { hostPlayerId: pid, hostNickname: nick, level: "osmosmjerka" } },
        {
          onSuccess: (s) => {
            setSessionCode(s.code);
            setMultiMode("waiting");
            persistSession(s.code, roomName);
          },
        }
      );
    });
  };

  const handleJoinRoom = () => {
    const code = joinCode.trim().toUpperCase();
    if (!code || !inputName.trim()) return;
    ensurePlayer((pid, nick) => {
      setSessionCode(code);
      joinSession.mutate(
        { sessionCode: code, data: { playerId: pid, nickname: nick } },
        {
          onSuccess: () => {
            setMultiMode("waiting");
            persistSession(code, "");
            refetch();
          },
        }
      );
    });
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sessionCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleStartGame = () => {
    clearSession();
    setMultiOpen(false);
    setLocation(`/game/${session?.level ?? "osmosmjerka"}?session=${sessionCode}`);
  };

  const handleCloseMulti = (open: boolean) => {
    setMultiOpen(open);
    if (!open && !savedSession?.code) setMultiMode("menu");
  };

  const isNameReady = inputName.trim().length > 0;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
        <div className="absolute top-[10%] left-[10%] w-72 h-72 rounded-full bg-primary blur-[120px]" />
        <div className="absolute bottom-[20%] right-[10%] w-80 h-80 rounded-full bg-secondary blur-[120px]" />
        <div className="absolute top-[40%] left-[50%] w-72 h-72 rounded-full bg-accent blur-[100px]" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary mb-3 drop-shadow-sm">
          INFORMATIČKA IGRA
        </h1>
        <p className="text-2xl md:text-3xl text-muted-foreground font-bold">
          Najbolja avantura u svijetu računala!
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl z-10">
        <Card className="bg-card/80 backdrop-blur border-primary/20 shadow-xl shadow-primary/10">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 justify-center text-primary">
              <Gamepad2 className="w-8 h-8" />
              Započni Igru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSolo} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="text-base font-bold text-muted-foreground uppercase tracking-wider">Nadimak</label>
                <Input
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="npr. Haker123"
                  className="text-2xl h-16 bg-background border-primary/50 focus-visible:ring-primary text-center font-black placeholder:text-muted-foreground/50 placeholder:text-lg"
                  maxLength={15}
                  required
                />
                {nickname && inputName === nickname && (
                  <p className="text-sm text-primary/70 font-bold text-center flex items-center justify-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Nadimak je zapamćen
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={createPlayer.isPending || !isNameReady}
                className="w-full h-16 text-2xl font-black rounded-xl shadow-[0_4px_0_hsl(var(--primary-border))] hover:translate-y-[2px] hover:shadow-[0_2px_0_hsl(var(--primary-border))] active:translate-y-[4px] active:shadow-none transition-all"
              >
                <Play className="w-7 h-7 mr-2 fill-current" />
                Igraj Solo
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full h-14 text-xl font-black rounded-xl relative"
                onClick={handleOpenMulti}
                disabled={!isNameReady}
              >
                <Users className="w-6 h-6 mr-2" />
                Multiplayer
                {savedSession?.code && (
                  <span className="absolute top-1.5 right-2 text-xs bg-green-500 text-white rounded-full px-2 py-0.5 font-bold">Aktivan</span>
                )}
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline" className="h-12 font-bold text-base border-muted-foreground/30 hover:bg-muted">
                    <Info className="w-5 h-5 mr-2" />
                    Kako igrati?
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-primary/20 sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-display text-primary">Kako igrati?</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4 text-foreground/80 text-base">
                    <p className="font-bold text-lg text-white">Dobrodošli u Informatičku igru!</p>
                    <p>Zadatak je proći kroz 10 različitih razina, od kojih je svaka teža od prethodne.</p>
                    <ul className="list-disc pl-5 space-y-2 font-medium">
                      <li>Igre provjeravaju znanje informatike.</li>
                      <li>Točan odgovor donosi <strong className="text-primary">+10 bodova</strong>.</li>
                      <li>Netočan odgovor oduzima <strong className="text-destructive">-5 bodova</strong>.</li>
                      <li>Svako korištenje pomoći oduzima <strong className="text-accent">-5 bodova</strong>.</li>
                    </ul>
                    <p>Kada završiš svih 10 razina, dobit ćeš svoju <strong>Diplomu</strong>!</p>
                  </div>
                </DialogContent>
              </Dialog>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur border-secondary/20 shadow-xl shadow-secondary/10 flex flex-col">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2 justify-center text-secondary">
              <Trophy className="w-8 h-8" />
              Najbolji Igrači
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((entry, i) => (
                  <div key={entry.playerId} className="flex items-center justify-between p-3 rounded-xl bg-background/50 border border-border/50">
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center justify-center w-9 h-9 rounded-xl font-black text-base ${
                        i === 0 ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/50" :
                        i === 1 ? "bg-slate-300/20 text-slate-300 border border-slate-300/50" :
                        i === 2 ? "bg-amber-700/20 text-amber-600 border border-amber-700/50" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        #{entry.rank}
                      </span>
                      <span className="font-black text-lg text-white">{entry.nickname}</span>
                    </div>
                    <div className="font-black text-xl text-secondary flex items-center gap-1">
                      <Star className="w-4 h-4 fill-secondary" />
                      {entry.totalScore}
                    </div>
                  </div>
                ))}
                <Button variant="ghost" className="w-full mt-2 text-muted-foreground hover:text-foreground text-base font-bold" onClick={() => setLocation("/leaderboard")}>
                  Vidi cijelu ljestvicu
                </Button>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 py-8">
                <Trophy className="w-12 h-12 opacity-30" />
                <p className="font-bold text-base">Nema još igrača — budi prvi!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={multiOpen} onOpenChange={handleCloseMulti}>
        <DialogContent className="bg-card border-primary/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-primary flex items-center gap-2">
              <Users className="w-6 h-6" /> Multiplayer
            </DialogTitle>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {multiMode === "menu" && (
              <motion.div key="menu" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-3 py-2">
                <Button className="w-full h-14 text-xl font-black rounded-xl gap-3" onClick={() => setMultiMode("create")}>
                  <Plus className="w-6 h-6" /> Stvori sobu
                </Button>
                <Button variant="outline" className="w-full h-14 text-xl font-black rounded-xl border-secondary/50 text-secondary hover:bg-secondary/10 gap-3" onClick={() => setMultiMode("join")}>
                  <LogIn className="w-6 h-6" /> Pridruži se
                </Button>
              </motion.div>
            )}

            {multiMode === "create" && (
              <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-4 py-2">
                <div className="space-y-2">
                  <label className="text-base font-bold text-muted-foreground uppercase tracking-wider">Naziv sobe</label>
                  <Input value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="npr. Moja soba"
                    className="h-14 text-xl font-bold bg-background border-primary/40 text-center placeholder:text-muted-foreground/50 placeholder:text-base" maxLength={20} />
                </div>
                <p className="text-sm text-muted-foreground text-center">Kod sobe bit će automatski generiran.</p>
                <Button className="w-full h-14 text-xl font-black rounded-xl gap-2" onClick={handleCreateRoom}
                  disabled={createSession.isPending || !roomName.trim()}>
                  <Play className="w-5 h-5 fill-current" />
                  {createSession.isPending ? "Stvaranje..." : "Stvori sobu"}
                </Button>
                <Button variant="ghost" className="text-muted-foreground" onClick={() => setMultiMode("menu")}>← Natrag</Button>
              </motion.div>
            )}

            {multiMode === "join" && (
              <motion.div key="join" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-4 py-2">
                <div className="space-y-2">
                  <label className="text-base font-bold text-muted-foreground uppercase tracking-wider">Kod sobe</label>
                  <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="npr. ABCDEF"
                    className="h-14 text-center text-2xl font-black tracking-widest bg-background border-primary/40 placeholder:text-muted-foreground/50 placeholder:tracking-normal placeholder:text-base" maxLength={6} />
                </div>
                <Button className="w-full h-14 text-xl font-black rounded-xl gap-2" onClick={handleJoinRoom}
                  disabled={joinSession.isPending || joinCode.length < 4}>
                  <LogIn className="w-5 h-5" />
                  {joinSession.isPending ? "Pridruživanje..." : "Pridruži se"}
                </Button>
                <Button variant="ghost" className="text-muted-foreground" onClick={() => setMultiMode("menu")}>← Natrag</Button>
              </motion.div>
            )}

            {multiMode === "waiting" && session && (
              <motion.div key="waiting" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex flex-col gap-4 py-2">
                <div className="text-center">
                  <h3 className="text-xl font-display font-black text-white">Čekaonica</h3>
                  {roomName && <p className="text-muted-foreground font-bold">{roomName}</p>}
                </div>
                <div className="bg-background/80 border border-primary/30 rounded-2xl p-4">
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
                  <p className="text-xs text-muted-foreground uppercase font-bold">Igrači ({session.participants.length})</p>
                  {session.participants.map((p) => (
                    <div key={p.playerId} className="flex items-center justify-between p-3 bg-background/60 border border-border/30 rounded-xl">
                      <span className="font-black text-white text-base">{p.nickname}</span>
                      <span className="text-primary font-black">{p.score} bod.</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full h-14 text-xl font-black rounded-xl gap-2" onClick={handleStartGame}>
                  <Play className="w-5 h-5 fill-current" />
                  Kreni s igrom!
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground text-xs" onClick={() => { clearSession(); setMultiMode("menu"); setSessionCode(""); }}>
                  Napusti sobu
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  );
}
