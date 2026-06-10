import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SORT_CATEGORIES } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle, XCircle } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

export function RazvrstavanjGame({ onScore }: Props) {
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [placed, setPlaced] = useState<Record<string, { category: string; correct: boolean }>>({});
  const [dragItem, setDragItem] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintItem, setHintItem] = useState<string | null>(null);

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

    if (correct) {
      setScore((s) => s + 10);
      setShowCelebration(true);
    } else {
      setScore((s) => Math.max(0, s - 5));
    }

    const allDone = items.every((i) => newPlaced[i.id]);
    if (allDone) {
      setTimeout(() => {
        setShowComplete(true);
        onScore(score + (correct ? 10 : -5), true);
      }, 2000);
    }
  };

  const handleHint = () => {
    if (hintUsed || unplaced.length === 0) return;
    setHintUsed(true);
    setHintItem(unplaced[0].id);
    setScore((s) => Math.max(0, s - 5));
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Razvrstavanje" score={score} onHint={handleHint} hintUsed={hintUsed} />
      <Celebration show={showCelebration} message="Tocno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 p-4 flex flex-col gap-4 max-w-2xl mx-auto w-full">
        <p className="text-center text-sm font-bold text-muted-foreground">{SORT_CATEGORIES.name}</p>
        <p className="text-center text-xs text-muted-foreground">Povuci stavke u ispravnu kategoriju</p>

        {/* Unplaced items pool */}
        <div className="bg-card/50 border border-border/30 rounded-2xl p-3 min-h-[80px]">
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
                  className={`px-4 py-2 rounded-xl border-2 font-bold text-sm cursor-grab active:cursor-grabbing select-none transition-colors ${
                    hintItem === item.id
                      ? "border-accent bg-accent/20 text-accent"
                      : "border-primary/50 bg-primary/10 text-white hover:bg-primary/20"
                  }`}
                >
                  {item.text}
                  {hintItem === item.id && (
                    <span className="ml-2 text-xs">→ {item.category}</span>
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
                className="bg-card/60 border-2 border-dashed border-border/40 rounded-2xl p-3 hover:border-primary/50 hover:bg-primary/5 transition-colors min-h-[80px]"
              >
                <p className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2">{cat}</p>
                <div className="flex flex-wrap gap-2">
                  {catItems.map((item) => {
                    const result = placed[item.id]!;
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold ${
                          result.correct
                            ? "bg-green-500/20 border border-green-500/40 text-green-400"
                            : "bg-destructive/20 border border-destructive/40 text-destructive"
                        }`}
                      >
                        {result.correct ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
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
