import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QUIZ_QUESTIONS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle, XCircle } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

export function KvizGame({ onScore }: Props) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [answered, setAnswered] = useState(false);

  const question = QUIZ_QUESTIONS[currentQ];
  const progress = ((currentQ) / QUIZ_QUESTIONS.length) * 100;

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);

    if (idx === question.correct) {
      const pts = 10;
      setScore((s) => s + pts);
      setShowCelebration(true);
    } else {
      const pts = -5;
      setScore((s) => Math.max(0, s + pts));
      setShowWrong(true);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= QUIZ_QUESTIONS.length) {
      setShowComplete(true);
      onScore(score, true);
    } else {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setAnswered(false);
      setHintShown(false);
      setHintUsed(false);
    }
  };

  const handleHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    setHintShown(true);
    setScore((s) => Math.max(0, s - 5));
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Kviz" score={score} onHint={handleHint} hintUsed={hintUsed} />
      <Celebration show={showCelebration} message="Tocno!" points={10} onDone={() => { setShowCelebration(false); handleNext(); }} />
      <WrongAnimation show={showWrong} onDone={() => { setShowWrong(false); handleNext(); }} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 p-4 flex flex-col gap-4 max-w-xl mx-auto w-full">
        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-muted/50 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-sm font-bold text-muted-foreground">{currentQ + 1}/{QUIZ_QUESTIONS.length}</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex flex-col gap-4"
          >
            <div className="bg-card border border-border/50 rounded-2xl p-6 text-center">
              <p className="text-xl font-display font-black text-white leading-tight">{question.question}</p>
            </div>

            {hintShown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-3 text-sm text-accent font-bold"
              >
                Savjet: {question.hint}
              </motion.div>
            )}

            <div className="grid grid-cols-1 gap-3">
              {question.options.map((opt, idx) => {
                const isCorrect = idx === question.correct;
                const isSelected = idx === selected;
                let cls = "w-full p-4 rounded-2xl border-2 text-left font-bold text-base transition-all ";
                if (!answered) {
                  cls += "border-border/50 bg-card/60 hover:border-primary/50 hover:bg-primary/10 cursor-pointer";
                } else if (isCorrect) {
                  cls += "border-green-500 bg-green-500/20 text-green-400";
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
                      <span className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center text-sm font-black flex-shrink-0">
                        {["A", "B", "C", "D"][idx]}
                      </span>
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle className="w-5 h-5 ml-auto text-green-500" />}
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
