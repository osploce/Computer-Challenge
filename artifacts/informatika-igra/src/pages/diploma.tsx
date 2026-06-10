import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { usePlayerStore } from "@/hooks/use-player";
import { useGetPlayer } from "@workspace/api-client-react";
import { Trophy, Star, Award, Medal, ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Diploma() {
  const [, setLocation] = useLocation();
  const { playerId, nickname } = usePlayerStore();
  const { data: player } = useGetPlayer(playerId ?? "", {
    query: { enabled: !!playerId, queryKey: [`/api/players/${playerId}`] },
  });

  if (!player?.earnedDiploma && playerId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h2 className="text-2xl font-display font-black text-white mb-4">Diploma nije zarađena</h2>
          <p className="text-muted-foreground mb-6">Završi sve razine da dobiješ diplomu!</p>
          <Button onClick={() => setLocation("/lobby")} className="gap-2 font-bold">
            <ArrowLeft className="w-4 h-4" />
            Na razine
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background sparkles */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              x: [0, (Math.random() - 0.5) * 100],
              y: [0, (Math.random() - 0.5) * 100],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
            className="absolute rounded-full w-3 h-3"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: ["#00e5ff", "#ff1493", "#ffd700", "#7fff00"][Math.floor(Math.random() * 4)],
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", bounce: 0.4 }}
        className="max-w-xl w-full"
      >
        {/* Diploma card */}
        <div className="bg-card border-4 border-yellow-500/50 rounded-3xl p-8 text-center shadow-2xl shadow-yellow-500/10 relative overflow-hidden">
          {/* Corner decorations */}
          <div className="absolute top-4 left-4 w-8 h-8 border-l-4 border-t-4 border-yellow-500/50 rounded-tl-xl" />
          <div className="absolute top-4 right-4 w-8 h-8 border-r-4 border-t-4 border-yellow-500/50 rounded-tr-xl" />
          <div className="absolute bottom-4 left-4 w-8 h-8 border-l-4 border-b-4 border-yellow-500/50 rounded-bl-xl" />
          <div className="absolute bottom-4 right-4 w-8 h-8 border-r-4 border-b-4 border-yellow-500/50 rounded-br-xl" />

          <motion.div
            animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            <Award className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
          </motion.div>

          <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest mb-2">
            Potvrda o Završetku
          </p>

          <h1 className="text-3xl font-display font-black text-white mb-1">
            DIPLOMA
          </h1>
          <h2 className="text-xl font-display font-bold text-yellow-400 mb-6">
            Informatika - Edukativne Igre
          </h2>

          <div className="my-6 border-t border-border/50 pt-6">
            <p className="text-muted-foreground mb-2">Dodjeljuje se</p>
            <p className="text-4xl font-display font-black text-primary mb-6">{nickname ?? player?.nickname}</p>
            <p className="text-muted-foreground leading-relaxed">
              za uspješno završavanje svih 10 razina edukativnih igara iz informatike
              i dokazivanje izvrsnog znanja računalnih pojmova.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 my-6 py-4 border-t border-b border-border/30">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-2xl font-black text-primary">
                <Star className="w-5 h-5 fill-primary" />
                {player?.totalScore ?? 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Ukupno bodova</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-accent">10</div>
              <p className="text-xs text-muted-foreground mt-1">Razina</p>
            </div>
            <div className="text-center">
              <Medal className="w-7 h-7 text-yellow-400 mx-auto" />
              <p className="text-xs text-muted-foreground mt-1">Medalja</p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground mb-6">
            Datum: {new Date().toLocaleDateString("hr-HR", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1 gap-2 font-bold" onClick={() => setLocation("/lobby")}>
            <ArrowLeft className="w-4 h-4" />
            Na razine
          </Button>
          <Button className="flex-1 gap-2 font-bold bg-yellow-500 text-black hover:bg-yellow-400" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            Ispisi diplomu
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
