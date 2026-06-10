import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QUIZ_QUESTIONS } from "@/data/game-content";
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

const LABELS = ["A", "B", "C", "D"];
const LEVEL = "kviz";

export function KvizGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const [currentQ, setCurrentQ] = useState(() => loadGameState<{ currentQ: number }>(LEVEL)?.currentQ ?? 0);
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [showComplete, setShowComplete] = useState(false);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    saveGameState(LEVEL, { currentQ, score });
  }, [currentQ, score]);

  const question = QUIZ_QUESTIONS[currentQ];
  const progress = ((currentQ) / QUIZ_QUESTIONS.length) * 100;

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);

    if (idx === question.correct) {
      setScore((s) => s + 10);
      setShowCelebration(true);
    } else {
      setScore((s) => Math.max(0, s - 5));
      setShowWrong(true);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= QUIZ_QUESTIONS.length) {
      clearGameState(LEVEL);
      setShowComplete(true);
      onScore(score, true);
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setAnswered(false);
      setHints([]);
    }
  };

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    setHints((h) => [...h, question.hint]);
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Kviz" score={score} onHint={handleHint} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => { setShowCelebration(false); handleNext(); }} />
      <WrongAnimation show={showWrong} onDone={() => { setShowWrong(false); handleNext(); }} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 p-4 flex flex-col gap-4 max-w-xl mx-auto w-full">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-muted/50 rounded-full h-3 overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-base font-black text-muted-foreground">{currentQ + 1}/{QUIZ_QUESTIONS.length}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex flex-col gap-4"
          >
            <div className="bg-card border-2 border-border/50 rounded-2xl p-6 text-center">
              <p className="text-2xl font-display font-black text-white leading-tight">{question.question}</p>
            </div>

            {hints.length > 0 && (
              <div className="space-y-1">
                {hints.map((h, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-3 text-base text-accent font-bold">
                    💡 Savjet {i + 1}: {h}
                  </motion.div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {question.options.map((opt, idx) => {
                const isCorrect = idx === question.correct;
                const isSelected = idx === selected;
                let cls = "w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-all ";
                if (!answered) {
                  cls += "border-border/50 bg-card/60 hover:border-primary/60 hover:bg-primary/10 cursor-pointer";
                } else if (isCorrect) {
                  cls += "border-green-400 bg-green-500/20 text-green-300";
                } else if (isSelected) {
                  cls += "border-destructive bg-destructive/20 text-destructive";
                } else {
                  cls += "border-border/30 bg-card/30 text-muted-foreground";
                }

                return (
                  <motion.button
                    key={idx}
                    whileHover={!answered ? { scale: 1.02 } : {}}
                    whileTap={!answered ? { scale: 0.98 } : {}}
                    className={cls}
                    onClick={() => handleAnswer(idx)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0 ${
                        !answered ? "bg-muted/60" :
                        isCorrect ? "bg-green-500/30 text-green-300" :
                        isSelected ? "bg-destructive/30 text-destructive" :
                        "bg-muted/30"
                      }`}>
                        {LABELS[idx]}
                      </span>
                      <span className="text-base">{opt}</span>
                      {answered && isCorrect && <CheckCircle className="w-5 h-5 ml-auto text-green-400" />}
                      {answered && isSelected && !isCorrect && <XCircle className="w-5 h-5 ml-auto text-destructive" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
