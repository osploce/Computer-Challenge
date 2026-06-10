import { motion } from "framer-motion";
import { ArrowLeft, Lightbulb, Star } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface GameHeaderProps {
  title: string;
  score: number;
  onHint?: () => void;
  hintUsed?: boolean;
  hintCost?: number;
}

export function GameHeader({ title, score, onHint, hintUsed, hintCost = 5 }: GameHeaderProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="flex items-center justify-between p-4 bg-card/80 backdrop-blur border-b border-border/50">
      <Button variant="ghost" size="sm" onClick={() => setLocation("/lobby")} className="gap-2 font-bold">
        <ArrowLeft className="w-4 h-4" />
        Natrag
      </Button>

      <h1 className="text-lg font-display font-black text-primary">{title}</h1>

      <div className="flex items-center gap-3">
        <motion.div
          key={score}
          initial={{ scale: 1.5 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1 bg-primary/20 border border-primary/40 rounded-xl px-3 py-1.5"
        >
          <Star className="w-4 h-4 text-primary fill-primary" />
          <span className="font-black text-primary">{score}</span>
        </motion.div>

        {onHint && (
          <Button
            variant="outline"
            size="sm"
            onClick={onHint}
            disabled={hintUsed}
            className="gap-2 border-accent/50 text-accent hover:bg-accent/10 font-bold disabled:opacity-40"
          >
            <Lightbulb className="w-4 h-4" />
            -{hintCost}
          </Button>
        )}
      </div>
    </div>
  );
}
