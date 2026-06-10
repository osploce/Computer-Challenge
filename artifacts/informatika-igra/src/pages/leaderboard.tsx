import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { usePlayerStore } from "@/hooks/use-player";
import { Trophy, Star, Medal, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Leaderboard() {
  const [, setLocation] = useLocation();
  const { playerId } = usePlayerStore();
  const { data: leaderboard, isLoading } = useGetLeaderboard();

  return (
    <div className="min-h-screen p-4 pb-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8 pt-2">
          <Button variant="ghost" onClick={() => setLocation("/lobby")} className="gap-2 font-bold text-base">
            <ArrowLeft className="w-5 h-5" />
            Natrag
          </Button>
          <Button variant="ghost" onClick={() => setLocation("/")} className="gap-2 font-bold text-muted-foreground hover:text-foreground">
            <Home className="w-4 h-4" />
            Početna
          </Button>
        </div>

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Trophy className="w-20 h-20 text-yellow-400 fill-yellow-400/30 mx-auto mb-4" />
          <h1 className="text-4xl font-display font-black text-white">Ljestvica Prvaka</h1>
          <p className="text-lg text-muted-foreground mt-2 font-bold">Tko je najbolji informatičar?</p>
        </motion.div>

        {isLoading ? (
          <div className="text-center text-muted-foreground py-12 text-lg">Učitavanje...</div>
        ) : (
          <div className="space-y-3">
            {leaderboard?.map((entry, i) => {
              const isMe = entry.playerId === playerId;
              return (
                <motion.div
                  key={entry.playerId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                    isMe
                      ? "border-primary/60 bg-primary/10 shadow-lg shadow-primary/10"
                      : "border-border/50 bg-card/60"
                  }`}
                >
                  <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center font-black text-base ${
                    i === 0 ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50" :
                    i === 1 ? "bg-slate-400/20 text-slate-300 border border-slate-400/40" :
                    i === 2 ? "bg-amber-700/20 text-amber-600 border border-amber-700/40" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {i < 3 ? <Medal className="w-5 h-5" /> : `#${entry.rank}`}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-display font-black text-lg truncate ${isMe ? "text-primary" : "text-white"}`}>
                        {entry.nickname}
                      </span>
                      {isMe && (
                        <span className="text-xs bg-primary/20 text-primary border border-primary/40 rounded-full px-2 py-0.5 font-bold">
                          Ti
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5 font-bold">
                      {entry.completedLevels}/10 razina
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/30 rounded-xl px-4 py-2.5">
                    <Star className="w-4 h-4 text-primary fill-primary" />
                    <span className="font-black text-primary text-lg">{entry.totalScore}</span>
                  </div>
                </motion.div>
              );
            })}

            {(!leaderboard || leaderboard.length === 0) && (
              <div className="text-center py-16 text-muted-foreground">
                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="font-bold text-lg">Nema još igrača. Budi prvi!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
