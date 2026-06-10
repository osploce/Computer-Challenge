import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MEMORY_PAIRS } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

interface Card {
  id: string;
  pairId: string;
  text: string;
  type: "term" | "definition";
  flipped: boolean;
  matched: boolean;
}

export function MemoryGame({ onScore }: Props) {
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);

  const buildCards = useCallback((): Card[] => {
    const all: Card[] = [];
    MEMORY_PAIRS.forEach((p) => {
      all.push({ id: `${p.id}-term`, pairId: p.id, text: p.term, type: "term", flipped: false, matched: false });
      all.push({ id: `${p.id}-def`, pairId: p.id, text: p.definition, type: "definition", flipped: false, matched: false });
    });
    return all.sort(() => Math.random() - 0.5);
  }, []);

  const [cards, setCards] = useState<Card[]>(buildCards);

  const handleFlip = (id: string) => {
    if (locked) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched || selected.includes(id)) return;
    if (selected.length >= 2) return;

    const newSelected = [...selected, id];
    setCards((cs) => cs.map((c) => c.id === id ? { ...c, flipped: true } : c));
    setSelected(newSelected);

    if (newSelected.length === 2) {
      setLocked(true);
      const [a, b] = newSelected.map((s) => cards.find((c) => c.id === s)!);
      setTimeout(() => {
        if (a.pairId === b.pairId && a.type !== b.type) {
          setCards((cs) => cs.map((c) => newSelected.includes(c.id) ? { ...c, matched: true } : c));
          setScore((s) => s + 10);
          setShowCelebration(true);
          const allMatched = cards.filter((c) => !c.matched && !newSelected.includes(c.id)).length === 0;
          if (allMatched) {
            setTimeout(() => {
              setShowComplete(true);
              onScore(score + 10, true);
            }, 2000);
          }
        } else {
          setCards((cs) => cs.map((c) => newSelected.includes(c.id) ? { ...c, flipped: false } : c));
          setScore((s) => Math.max(0, s - 5));
        }
        setSelected([]);
        setLocked(false);
      }, 1000);
    }
  };

  const matchedCount = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Memory" score={score} />
      <Celebration show={showCelebration} message="Par!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="p-4 flex flex-col gap-4 max-w-xl mx-auto w-full flex-1">
        <div className="text-center text-sm text-muted-foreground font-bold">
          Pronađeno parova: {matchedCount}/{MEMORY_PAIRS.length}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              className="relative cursor-pointer"
              style={{ perspective: 500 }}
              onClick={() => handleFlip(card.id)}
              whileHover={{ scale: card.flipped || card.matched ? 1 : 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                animate={{ rotateY: card.flipped || card.matched ? 0 : 180 }}
                transition={{ duration: 0.4 }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative w-full"
              >
                {/* Front */}
                <div
                  className={`rounded-xl p-2 aspect-square flex items-center justify-center text-xs font-black text-center leading-tight border-2 ${
                    card.matched
                      ? "border-green-500 bg-green-500/20 text-green-400"
                      : "border-primary/50 bg-primary/10 text-white"
                  }`}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  {card.text}
                </div>
                {/* Back */}
                <div
                  className="absolute inset-0 rounded-xl aspect-square flex items-center justify-center border-2 border-border/50 bg-card"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <div className="w-8 h-8 text-muted-foreground/40 font-black text-2xl">?</div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
