import { motion } from "framer-motion";
import { ArrowLeft, Lightbulb, Star, Home } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface GameHeaderProps {
  title: string;
  score: number;
  onHint?: () => void;
  hintCost?: number;
}

export function GameHeader({ title, score, onHint, hintCost = 5 }: GameHeaderProps) {
  const [, setLocation] = useLocation();

  return (
    <div className="flex items-center justify-between p-4 bg-card/80 backdrop-blur border-b border-border/50 gap-2">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/lobby")} className="gap-2 font-bold text-base">
          <ArrowLeft className="w-5 h-5" />
          Natrag
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setLocation("/")} className="gap-1 font-bold text-muted-foreground hover:text-foreground">
          <Home className="w-4 h-4" />
          Početna
        </Button>
      </div>

      <h1 className="text-xl font-display font-black text-primary">{title}</h1>

      <div className="flex items-center gap-3">
        <motion.div
          key={score}
          initial={{ scale: 1.4 }}
          animate={{ scale: 1 }}
          className="flex items-center gap-1.5 bg-primary/20 border border-primary/40 rounded-xl px-3 py-2"
        >
          <Star className="w-5 h-5 text-primary fill-primary" />
          <span className="font-black text-primary text-lg">{score}</span>
        </motion.div>

        {onHint && (
          <Button
            variant="outline"
            size="sm"
            onClick={onHint}
            className="gap-2 border-accent/50 text-accent hover:bg-accent/10 font-bold text-base"
          >
            <Lightbulb className="w-4 h-4" />
            -{hintCost}
          </Button>
        )}
      </div>
    </div>
  );
}
