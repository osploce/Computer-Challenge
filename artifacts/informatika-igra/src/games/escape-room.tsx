import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ESCAPE_PUZZLES } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { Lock, Unlock, CheckCircle, XCircle, Key } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const LABELS = ["A", "B", "C", "D"];

export function EscapeRoomGame({ onScore }: Props) {
  const [currentPuzzle, setCurrentPuzzle] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [solvedPuzzles, setSolvedPuzzles] = useState<number[]>([]);

  const puzzle = ESCAPE_PUZZLES[currentPuzzle];

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);

    if (idx === puzzle.correct) {
      const newSolved = [...solvedPuzzles, currentPuzzle];
      setSolvedPuzzles(newSolved);
      setScore((s) => s + 10);
      setShowCelebration(true);
    } else {
      setScore((s) => Math.max(0, s - 5));
    }
  };

  const handleNext = () => {
    if (currentPuzzle + 1 >= ESCAPE_PUZZLES.length) {
      setShowComplete(true);
      onScore(score, true);
    } else {
      setCurrentPuzzle((p) => p + 1);
      setSelected(null);
      setAnswered(false);
      setHints([]);
    }
  };

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    setHints((h) => [...h, puzzle.hint]);
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Escape Room" score={score} onHint={handleHint} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => { setShowCelebration(false); if (currentPuzzle + 1 >= ESCAPE_PUZZLES.length) { setShowComplete(true); onScore(score + 10, true); } else handleNext(); }} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col gap-5 p-4 max-w-xl mx-auto w-full">
        {/* Progress steps */}
        <div className="flex items-center gap-1">
          {ESCAPE_PUZZLES.map((_, i) => (
            <div key={i} className="flex-1 flex items-center gap-1">
              <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                solvedPuzzles.includes(i) ? "border-green-500 bg-green-500/25" :
                i === currentPuzzle ? "border-primary bg-primary/25" :
                "border-border/30 bg-card/30"
              }`}>
                {solvedPuzzles.includes(i) ? <Unlock className="w-4 h-4 text-green-400" /> :
                 i === currentPuzzle ? <Key className="w-4 h-4 text-primary" /> :
                 <Lock className="w-4 h-4 text-muted-foreground/30" />}
              </div>
              {i < ESCAPE_PUZZLES.length - 1 && (
                <div className={`flex-1 h-0.5 ${solvedPuzzles.includes(i) ? "bg-green-500/50" : "bg-border/30"}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPuzzle}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="flex flex-col gap-4"
          >
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Key className="w-5 h-5 text-accent" />
                <span className="text-sm font-black text-accent uppercase tracking-wider">Zagonetka {currentPuzzle + 1} / {ESCAPE_PUZZLES.length}</span>
              </div>
              <h2 className="text-2xl font-display font-black text-white">{puzzle.title}</h2>
            </div>

            <div className="bg-card/80 border-2 border-accent/30 rounded-2xl p-5 space-y-4">
              <p className="text-foreground/90 text-base font-bold">{puzzle.description}</p>
              <div className="bg-background/80 border border-border/50 rounded-xl p-5 text-center">
                <p className="text-3xl font-mono font-black text-accent tracking-widest">{puzzle.content}</p>
              </div>
              <p className="font-black text-white text-base">{puzzle.question}</p>
            </div>

            {hints.length > 0 && (
              <div className="space-y-1">
                {hints.map((h, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-3 text-sm text-accent font-bold"
                  >
                    💡 Savjet {i + 1}: {h}
                  </motion.div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {puzzle.options.map((opt, idx) => {
                const isCorrect = idx === puzzle.correct;
                const isSelected = idx === selected;
                let cls = "p-4 rounded-2xl border-2 font-bold text-base transition-all text-left ";
                if (!answered) cls += "border-border/50 bg-card/50 hover:border-primary/70 hover:bg-primary/10 cursor-pointer active:scale-95";
                else if (isCorrect) cls += "border-green-400 bg-green-500/20 text-green-300";
                else if (isSelected) cls += "border-destructive bg-destructive/20 text-destructive";
                else cls += "border-border/30 bg-card/30 text-muted-foreground/50";

                return (
                  <motion.button
                    key={idx}
                    whileHover={!answered ? { scale: 1.02 } : {}}
                    whileTap={!answered ? { scale: 0.98 } : {}}
                    className={cls}
                    onClick={() => handleAnswer(idx)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0 ${
                        !answered ? "bg-muted/60" :
                        isCorrect ? "bg-green-500/30 text-green-300" :
                        isSelected ? "bg-destructive/30 text-destructive" :
                        "bg-muted/30"
                      }`}>{LABELS[idx]}</span>
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle className="w-4 h-4 text-green-400 ml-auto flex-shrink-0" />}
                      {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-destructive ml-auto flex-shrink-0" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {answered && !showCelebration && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleNext}
                className="w-full bg-primary text-primary-foreground font-black text-xl py-4 rounded-2xl hover:opacity-90 transition-opacity"
              >
                {currentPuzzle + 1 < ESCAPE_PUZZLES.length ? "Sljedeća zagonetka →" : "🎉 Pobjegni!"}
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
