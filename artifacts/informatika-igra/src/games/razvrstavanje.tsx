import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SORT_CATEGORIES } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle, XCircle } from "lucide-react";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

const LEVEL = "razvrstavanje";

export function RazvrstavanjGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [placed, setPlaced] = useState<Record<string, { category: string; correct: boolean }>>(() => {
    return loadGameState<{ placed: Record<string, { category: string; correct: boolean }> }>(LEVEL)?.placed ?? {};
  });
  const [dragItem, setDragItem] = useState<string | null>(null);
  const [hints, setHints] = useState<Record<string, string>>({});

  useEffect(() => {
    saveGameState(LEVEL, { placed, score });
  }, [placed, score]);

  const items = SORT_CATEGORIES.items;
  const categories = SORT_CATEGORIES.categories;

  const unplaced = items.filter((item) => !placed[item.id]);
  const allPlaced = unplaced.length === 0;

  const handleDrop = (category: string) => {
    if (!dragItem) return;
    const item = items.find((i) => i.id === dragItem)!;
    const correct = item.category === category;
    const newPlaced = { ...placed, [dragItem]: { category, correct } };
    setPlaced(newPlaced);
    setDragItem(null);

    const newScore = score + (correct ? 10 : -5);
    if (correct) {
      setScore((s) => s + 10);
      setShowCelebration(true);
    } else {
      setScore((s) => Math.max(0, s - 5));
      setShowWrong(true);
    }

    const allDone = items.every((i) => newPlaced[i.id]);
    if (allDone) {
      setTimeout(() => {
        clearGameState(LEVEL);
        setShowComplete(true);
        onScore(newScore, true);
      }, 1500);
    }
  };

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    const unfound = unplaced.find((i) => !hints[i.id]);
    if (unfound) setHints((h) => ({ ...h, [unfound.id]: unfound.category }));
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Razvrstavanje" score={score} onHint={handleHint} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 p-4 flex flex-col gap-4 max-w-2xl mx-auto w-full">
        <div className="text-center">
          <p className="text-base font-black text-white">{SORT_CATEGORIES.name}</p>
          <p className="text-sm text-muted-foreground font-bold">Povuci stavke u ispravnu kategoriju</p>
        </div>

        {/* Unplaced items pool */}
        <div className="bg-card/50 border-2 border-border/30 rounded-2xl p-3 min-h-[90px]">
          <p className="text-xs text-muted-foreground font-black uppercase tracking-wider mb-2">Stavke za razvrstavanje:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <AnimatePresence>
              {unplaced.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  draggable
                  onDragStart={() => setDragItem(item.id)}
                  onDragEnd={() => setDragItem(null)}
                  whileDrag={{ scale: 1.1, zIndex: 10 }}
                  className={`px-4 py-2 rounded-xl border-2 font-black text-base cursor-grab active:cursor-grabbing select-none transition-colors ${
                    hints[item.id]
                      ? "border-accent bg-accent/20 text-accent"
                      : "border-primary/60 bg-primary/15 text-white hover:bg-primary/25"
                  }`}
                >
                  {item.text}
                  {hints[item.id] && (
                    <span className="ml-2 text-xs font-bold">→ {hints[item.id]}</span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Category drop zones */}
        <div className="grid grid-cols-1 gap-3 flex-1">
          {categories.map((cat) => {
            const catItems = items.filter((i) => placed[i.id]?.category === cat);
            return (
              <div
                key={cat}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(cat)}
                className="bg-card/60 border-2 border-dashed border-border/50 rounded-2xl p-3 hover:border-primary/60 hover:bg-primary/5 transition-colors min-h-[90px]"
              >
                <p className="text-sm font-black text-white uppercase tracking-wide mb-2">{cat}</p>
                <div className="flex flex-wrap gap-2">
                  {catItems.map((item) => {
                    const result = placed[item.id]!;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-base font-bold ${
                          result.correct
                            ? "bg-green-500/25 border-2 border-green-400/50 text-green-300"
                            : "bg-destructive/20 border-2 border-destructive/40 text-destructive"
                        }`}
                      >
                        {result.correct ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {item.text}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
