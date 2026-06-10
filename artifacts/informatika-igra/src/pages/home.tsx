import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCreatePlayer, useGetLeaderboard } from "@workspace/api-client-react";
import { usePlayerStore } from "@/hooks/use-player";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Trophy, Users, Play, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Home() {
  const [, setLocation] = useLocation();
  const { playerId, nickname, setPlayerId, setPlayerNickname } = usePlayerStore();
  const [inputName, setInputName] = useState(nickname || "");
  
  const createPlayer = useCreatePlayer();
  const { data: leaderboard } = useGetLeaderboard();

  const handlePlay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim()) return;

    if (playerId && inputName === nickname) {
      setLocation("/lobby");
      return;
    }

    createPlayer.mutate({ data: { nickname: inputName.trim() } }, {
      onSuccess: (player) => {
        setPlayerId(player.id);
        setPlayerNickname(player.nickname);
        setLocation("/lobby");
      }
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-20">
        <div className="absolute top-[10%] left-[10%] w-64 h-64 rounded-full bg-primary blur-[100px]" />
        <div className="absolute bottom-[20%] right-[10%] w-80 h-80 rounded-full bg-secondary blur-[100px]" />
        <div className="absolute top-[40%] left-[50%] w-72 h-72 rounded-full bg-accent blur-[100px]" />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary mb-4 drop-shadow-sm">
          INFORMATIKA IGRA
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground font-bold">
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
            <form onSubmit={handlePlay} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Tvoj Nadimak</label>
                <Input 
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="SuperHaker99"
                  className="text-xl h-14 bg-background border-primary/50 focus-visible:ring-primary text-center font-bold"
                  maxLength={15}
                  required
                />
              </div>
              
              <Button 
                type="submit" 
                size="lg" 
                disabled={createPlayer.isPending || !inputName.trim()}
                className="w-full h-16 text-xl font-bold rounded-xl shadow-[0_4px_0_hsl(var(--primary-border))] hover:translate-y-[2px] hover:shadow-[0_2px_0_hsl(var(--primary-border))] active:translate-y-[4px] active:shadow-none transition-all"
              >
                <Play className="w-6 h-6 mr-2 fill-current" />
                KRENI!
              </Button>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="h-12 font-bold"
                  onClick={() => setLocation("/multiplayer")}
                >
                  <Users className="w-5 h-5 mr-2" />
                  Multiplayer
                </Button>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="h-12 font-bold border-muted-foreground/30 hover:bg-muted">
                      <Info className="w-5 h-5 mr-2" />
                      Kako igrati
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-primary/20 sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-display text-primary">Kako igrati?</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4 text-foreground/80">
                      <p>Dobrodošao u Informatika Igru! Tvoj zadatak je proći kroz 10 različitih razina, od kojih je svaka teža od prethodne.</p>
                      <ul className="list-disc pl-5 space-y-2 font-medium">
                        <li>Igre testiraju tvoje znanje informatike.</li>
                        <li>Točan odgovor donosi <strong>+10 bodova</strong>.</li>
                        <li>Netočan odgovor oduzima <strong>-5 bodova</strong>.</li>
                        <li>Korištenje pomoći oduzima <strong>-5 bodova</strong>.</li>
                      </ul>
                      <p>Kada završiš svih 10 razina, dobit ćeš svoju <strong>Diplomu</strong>!</p>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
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
            {leaderboard ? (
              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((entry, i) => (
                  <div key={entry.playerId} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                        i === 0 ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/50" :
                        i === 1 ? "bg-slate-300/20 text-slate-300 border border-slate-300/50" :
                        i === 2 ? "bg-amber-700/20 text-amber-600 border border-amber-700/50" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        #{entry.rank}
                      </span>
                      <span className="font-bold">{entry.nickname}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-secondary">{entry.totalScore}</div>
                      <div className="text-xs text-muted-foreground">Bodova</div>
                    </div>
                  </div>
                ))}
                
                <Button 
                  variant="ghost" 
                  className="w-full mt-2 text-muted-foreground hover:text-foreground"
                  onClick={() => setLocation("/leaderboard")}
                >
                  Vidi cijelu ljestvicu
                </Button>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                Učitavanje ljestvice...
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}