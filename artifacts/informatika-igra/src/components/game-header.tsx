import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lightbulb, Star, Pause, Play, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/hooks/use-game-timer";

interface GameHeaderProps {
  title: string;
  score: number;
  onHint?: () => void;
  hintCost?: number;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

export function GameHeader({ title, score, onHint, hintCost = 5, paused, onPauseToggle, elapsed }: GameHeaderProps) {
  const [, setLocation] = useLocation();

  return (
    <>
      <div className="flex items-center justify-between p-3 bg-card/80 backdrop-blur border-b border-border/50 gap-2 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/lobby")} className="gap-1.5 font-bold text-base">
          <ArrowLeft className="w-5 h-5" />
          Natrag
        </Button>

        <h1 className="text-lg font-display font-black text-primary">{title}</h1>

        <div className="flex items-center gap-2">
          {elapsed !== undefined && (
            <div className="flex items-center gap-1 text-muted-foreground font-bold text-sm">
              <Clock className="w-4 h-4" />
              {formatTime(elapsed)}
            </div>
          )}

          <motion.div
            key={score}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1.5 bg-primary/20 border border-primary/40 rounded-xl px-3 py-1.5"
          >
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="font-black text-primary text-base">{score}</span>
          </motion.div>

          {onHint && (
            <Button
              variant="outline"
              size="sm"
              onClick={onHint}
              disabled={paused}
              className="gap-1.5 border-accent/50 text-accent hover:bg-accent/10 font-bold text-sm px-2.5"
            >
              <Lightbulb className="w-4 h-4" />
              -{hintCost}
            </Button>
          )}

          {onPauseToggle && (
            <Button
              variant="outline"
              size="sm"
              onClick={onPauseToggle}
              className={`gap-1.5 font-bold text-sm px-2.5 ${paused ? "border-green-500/50 text-green-400 hover:bg-green-500/10" : "border-border/50 hover:bg-muted/30"}`}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {paused ? "Nastavi" : "Pauza"}
            </Button>
          )}
        </div>
      </div>

      {/* Pause overlay */}
      <AnimatePresence>
        {paused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-6"
            onClick={onPauseToggle}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Pause className="w-20 h-20 text-primary mx-auto mb-4 opacity-80" />
              <h2 className="text-4xl font-display font-black text-white mb-2">Pauza</h2>
              {elapsed !== undefined && (
                <p className="text-muted-foreground font-bold mb-6">Proteklo: {formatTime(elapsed)}</p>
              )}
              <Button size="lg" onClick={onPauseToggle} className="text-xl font-black px-10 py-5 gap-3">
                <Play className="w-6 h-6 fill-current" />
                Nastavi igru
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
