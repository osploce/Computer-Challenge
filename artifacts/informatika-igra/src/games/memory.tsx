import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { MEMORY_PAIRS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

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

const LEVEL = "memory";

export function MemoryGame({ onScore }: Props) {
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);

  const buildCards = useCallback((): Card[] => {
    const saved = loadGameState<{ cards: Card[] }>(LEVEL);
    if (saved?.cards) return saved.cards.map((c) => ({ ...c, flipped: c.matched }));
    const all: Card[] = [];
    MEMORY_PAIRS.forEach((p) => {
      all.push({ id: `${p.id}-term`, pairId: p.id, text: p.term, type: "term", flipped: false, matched: false });
      all.push({ id: `${p.id}-def`, pairId: p.id, text: p.definition, type: "definition", flipped: false, matched: false });
    });
    return all.sort(() => Math.random() - 0.5);
  }, []);

  const [cards, setCards] = useState<Card[]>(buildCards);

  useEffect(() => {
    saveGameState(LEVEL, { cards, score });
  }, [cards, score]);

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
          const updatedCards = cards.map((c) => newSelected.includes(c.id) ? { ...c, matched: true } : c);
          setCards(updatedCards);
          setScore((s) => s + 10);
          setShowCelebration(true);
          const allMatched = updatedCards.every((c) => c.matched);
          if (allMatched) {
            setTimeout(() => {
              clearGameState(LEVEL);
              setShowComplete(true);
              onScore(score + 10, true);
            }, 1500);
          }
        } else {
          setCards((cs) => cs.map((c) => newSelected.includes(c.id) ? { ...c, flipped: false } : c));
          setScore((s) => Math.max(0, s - 5));
          setShowWrong(true);
        }
        setSelected([]);
        setLocked(false);
      }, 900);
    }
  };

  const matchedCount = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Memory" score={score} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="p-4 flex flex-col gap-4 max-w-xl mx-auto w-full flex-1">
        <div className="text-center text-base font-black text-muted-foreground">
          Pronađeni parovi: <span className="text-primary">{matchedCount}/{MEMORY_PAIRS.length}</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              className="relative cursor-pointer"
              style={{ perspective: 600 }}
              onClick={() => handleFlip(card.id)}
              whileHover={{ scale: card.flipped || card.matched ? 1 : 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                animate={{ rotateY: card.flipped || card.matched ? 0 : 180 }}
                transition={{ duration: 0.35 }}
                style={{ transformStyle: "preserve-3d" }}
                className="relative w-full"
              >
                {/* Front */}
                <div
                  className={`rounded-xl p-2 aspect-square flex items-center justify-center text-sm font-black text-center leading-tight border-2 ${
                    card.matched
                      ? "border-green-400 bg-green-500/25 text-green-300"
                      : "border-primary/60 bg-primary/15 text-white"
                  }`}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  {card.text}
                </div>
                {/* Back */}
                <div
                  className="absolute inset-0 rounded-xl aspect-square flex items-center justify-center border-2 border-muted/50 bg-card"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <span className="text-3xl font-black text-muted-foreground/40">?</span>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
