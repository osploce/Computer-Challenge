import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { usePlayerStore } from "@/hooks/use-player";
import { useGetPlayerProgress } from "@workspace/api-client-react";
import { LEVELS } from "@/data/game-content";
import { Trophy, Star, Medal, Grid3X3, SquareStack, User, LayoutGrid, Hash, Keyboard, HelpCircle, Navigation, DollarSign, Lock, Award, LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, React.ReactNode> = {
  Grid3x3: <Grid3X3 className="w-9 h-9" />,
  SquareStack: <SquareStack className="w-9 h-9" />,
  User: <User className="w-9 h-9" />,
  LayoutGrid: <LayoutGrid className="w-9 h-9" />,
  Hash: <Hash className="w-9 h-9" />,
  Keyboard: <Keyboard className="w-9 h-9" />,
  HelpCircle: <HelpCircle className="w-9 h-9" />,
  Navigation: <Navigation className="w-9 h-9" />,
  DollarSign: <DollarSign className="w-9 h-9" />,
  Lock: <Lock className="w-9 h-9" />,
};

export default function Lobby() {
  const [, setLocation] = useLocation();
  const { playerId, nickname, clearPlayer } = usePlayerStore();
  const { data: progress } = useGetPlayerProgress(playerId ?? "", {
    query: { enabled: !!playerId, queryKey: [`/api/players/${playerId}/progress`] },
  });

  if (!playerId) {
    setLocation("/");
    return null;
  }

  const totalScore = progress?.totalScore ?? 0;
  const completedCount = progress?.levels.filter((l) => l.completed).length ?? 0;

  const handleLogout = () => {
    clearPlayer();
    setLocation("/");
  };

  return (
    <div className="min-h-screen p-4 pb-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between py-4 mb-6 gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/")} className="gap-2 font-bold text-muted-foreground hover:text-foreground">
              <Home className="w-5 h-5" />
              Početna
            </Button>
            <div className="flex items-center gap-3 ml-2">
              <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground uppercase font-bold tracking-wider">Igrač</p>
                <p className="text-2xl font-display font-black text-white">{nickname}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <motion.div key={totalScore} initial={{ scale: 1.2 }} animate={{ scale: 1 }}>
              <div className="flex items-center gap-2 bg-primary/20 border border-primary/40 rounded-2xl px-5 py-3">
                <Star className="w-5 h-5 text-primary fill-primary" />
                <span className="text-2xl font-black text-primary">{totalScore}</span>
                <span className="text-base text-muted-foreground font-bold">bod.</span>
              </div>
            </motion.div>

            <div className="flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-2xl px-4 py-3">
              <Medal className="w-5 h-5 text-accent" />
              <span className="font-black text-accent text-lg">{completedCount}/10</span>
            </div>

            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-destructive gap-2 font-bold">
              <LogOut className="w-4 h-4" />
              Odjava
            </Button>
          </div>
        </div>

        {/* Diploma banner */}
        {progress?.allCompleted && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6 p-6 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-2 border-yellow-500/50 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <Award className="w-12 h-12 text-yellow-400" />
              <div>
                <p className="text-xl font-display font-black text-yellow-400">Čestitamo! Završio/la si sve razine!</p>
                <p className="text-muted-foreground font-bold">Preuzmi svoju diplomu!</p>
              </div>
            </div>
            <Button onClick={() => setLocation("/diploma")} className="bg-yellow-500 text-black font-black hover:bg-yellow-400 text-base">
              Diploma
            </Button>
          </motion.div>
        )}

        <h2 className="text-3xl font-display font-black text-white mb-5">Odaberi Razinu</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {LEVELS.map((level, index) => {
            const levelProgress = progress?.levels.find((l) => l.level === level.id);
            const completed = levelProgress?.completed ?? false;
            const bestScore = levelProgress?.bestScore ?? 0;

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setLocation(`/game/${level.id}`)}
                className="relative cursor-pointer rounded-2xl overflow-hidden border border-white/10 group"
              >
                <div className={`bg-gradient-to-br ${level.color} p-5 flex flex-col items-center gap-3 min-h-[170px] justify-center`}>
                  {completed && (
                    <div className="absolute top-2 right-2 w-8 h-8 bg-white/25 rounded-full flex items-center justify-center">
                      <Star className="w-4 h-4 text-white fill-white" />
                    </div>
                  )}
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white">
                    {iconMap[level.icon]}
                  </div>
                  <p className="text-base font-display font-black text-white text-center leading-tight">{level.name}</p>
                  {bestScore > 0 && (
                    <p className="text-sm font-bold text-white/80">{bestScore} bod.</p>
                  )}
                </div>
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-center gap-4 mt-8 flex-wrap">
          <Button variant="outline" onClick={() => setLocation("/leaderboard")} className="gap-2 border-secondary/50 text-secondary hover:bg-secondary/10 font-bold text-base">
            <Trophy className="w-5 h-5" />
            Ljestvica
          </Button>
        </div>
      </div>
    </div>
  );
}
