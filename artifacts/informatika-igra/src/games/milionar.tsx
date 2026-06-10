import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MILIONAR_QUESTIONS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { Trophy, Zap, Users, HelpCircle } from "lucide-react";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

const LEVEL = "milionar";

export function MilionarGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const [currentQ, setCurrentQ] = useState(() => loadGameState<{ currentQ: number }>(LEVEL)?.currentQ ?? 0);
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [lifelines, setLifelines] = useState(() => {
    const saved = loadGameState<{ lifelines: { fiftyFifty: boolean; hint: boolean; audience: boolean } }>(LEVEL);
    return saved?.lifelines ?? { fiftyFifty: true, hint: true, audience: true };
  });
  const [audienceData, setAudienceData] = useState<number[] | null>(null);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hints, setHints] = useState<string[]>([]);

  useEffect(() => {
    saveGameState(LEVEL, { currentQ, score, lifelines });
  }, [currentQ, score, lifelines]);

  const question = MILIONAR_QUESTIONS[currentQ];
  const LABELS = ["A", "B", "C", "D"];

  const handleAnswer = (idx: number) => {
    if (answered || eliminated.has(idx)) return;
    setSelectedIdx(idx);
    setAnswered(true);

    if (idx === question.correct) {
      const pts = Math.max(10, Math.floor(question.value / 100));
      setScore((s) => s + pts);
      setShowCelebration(true);
    } else {
      setShowWrong(true);
      setTimeout(() => {
        const banked = currentQ > 0 ? Math.max(10, Math.floor(MILIONAR_QUESTIONS[currentQ - 1].value / 100)) : 0;
        setGameOver(true);
        onScore(banked, currentQ >= 10);
      }, 700);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= MILIONAR_QUESTIONS.length) {
      clearGameState(LEVEL);
      setShowComplete(true);
      onScore(score, true);
    } else {
      setCurrentQ((q) => q + 1);
      setAnswered(false);
      setSelectedIdx(null);
      setEliminated(new Set());
      setAudienceData(null);
    }
  };

  const useFiftyFifty = () => {
    if (!lifelines.fiftyFifty || answered) return;
    setLifelines((l) => ({ ...l, fiftyFifty: false }));
    setScore((s) => Math.max(0, s - 5));
    const wrong = [0, 1, 2, 3].filter((i) => i !== question.correct);
    const toElim = wrong.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(new Set(toElim));
  };

  const useHintLifeline = () => {
    if (!lifelines.hint || answered) return;
    setLifelines((l) => ({ ...l, hint: false }));
    setScore((s) => Math.max(0, s - 5));
    setHints((h) => [...h, question.hint]);
  };

  const useAudience = () => {
    if (!lifelines.audience || answered) return;
    setLifelines((l) => ({ ...l, audience: false }));
    setScore((s) => Math.max(0, s - 5));
    const data = [0, 1, 2, 3].map((i) => i === question.correct ? 60 + Math.floor(Math.random() * 20) : Math.floor(Math.random() * 15));
    const total = data.reduce((a, b) => a + b, 0);
    setAudienceData(data.map((d) => Math.round((d / total) * 100)));
  };

  const prizeLabels = MILIONAR_QUESTIONS.map((q) =>
    q.value >= 1000 ? `${(q.value / 1000).toFixed(q.value % 1000 === 0 ? 0 : 1)}K` : String(q.value)
  );

  const resetGame = () => {
    setCurrentQ(0); setScore(0); setGameOver(false); setAnswered(false);
    setSelectedIdx(null); setEliminated(new Set()); setAudienceData(null);
    setHints([]);
    setLifelines({ fiftyFifty: true, hint: true, audience: true });
  };

  if (gameOver) {
    return (
      <div className="flex flex-col h-full">
        <GameHeader title="Milijunaš" score={score} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6 text-center">
          <Trophy className="w-20 h-20 text-yellow-400/30 mx-auto" />
          <h2 className="text-4xl font-display font-black text-white">Kraj igre!</h2>
          <p className="text-muted-foreground text-lg font-bold">Došao/la si do pitanja {currentQ + 1}</p>
          <div className="text-6xl font-black text-primary">{score} bod.</div>
          <button onClick={resetGame} className="bg-primary text-primary-foreground font-black text-xl px-10 py-4 rounded-2xl hover:opacity-90">
            Pokušaj ponovo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Milijunaš" score={score} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration
        show={showCelebration}
        message="Točno!"
        points={Math.max(10, Math.floor(question.value / 100))}
        onDone={() => { setShowCelebration(false); handleNext(); }}
      />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-4xl mx-auto w-full">
        <div className="flex-1 flex flex-col gap-4">
          <div className="bg-card/80 border-2 border-primary/30 rounded-2xl p-6 text-center">
            <p className="text-sm text-primary font-black uppercase tracking-wider mb-2">
              Pitanje {currentQ + 1} — vrijednost: {question.value.toLocaleString()} bod.
            </p>
            <p className="text-xl font-display font-black text-white leading-snug">{question.question}</p>
          </div>

          {/* Lifelines */}
          <div className="flex gap-2 justify-center flex-wrap">
            <button onClick={useFiftyFifty} disabled={!lifelines.fiftyFifty || answered}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl border text-base font-bold transition-all ${lifelines.fiftyFifty && !answered ? "border-accent/50 text-accent hover:bg-accent/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}>
              <Zap className="w-4 h-4" /> 50:50
            </button>
            <button onClick={useAudience} disabled={!lifelines.audience || answered}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl border text-base font-bold transition-all ${lifelines.audience && !answered ? "border-secondary/50 text-secondary hover:bg-secondary/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}>
              <Users className="w-4 h-4" /> Publika
            </button>
            <button onClick={useHintLifeline} disabled={!lifelines.hint || answered}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl border text-base font-bold transition-all ${lifelines.hint && !answered ? "border-primary/50 text-primary hover:bg-primary/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}>
              <HelpCircle className="w-4 h-4" /> Savjet
            </button>
          </div>

          {hints.length > 0 && (
            <div className="space-y-1">
              {hints.map((h, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-primary/10 border border-primary/30 rounded-xl px-4 py-2 text-base text-primary font-bold text-center">
                  💡 Savjet {i + 1}: {h}
                </motion.div>
              ))}
            </div>
          )}

          {audienceData && (
            <div className="bg-card/60 border border-border/30 rounded-xl p-4">
              <p className="text-sm font-black text-muted-foreground mb-3">Glasovi publike:</p>
              <div className="flex gap-2 items-end justify-center h-20">
                {audienceData.map((pct, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-sm font-bold text-muted-foreground">{pct}%</span>
                    <div className="w-full rounded-t-lg bg-primary/60" style={{ height: `${pct}%`, minHeight: 4 }} />
                    <span className="text-sm font-black">{LABELS[i]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Answers */}
          <div className="grid grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const isElim = eliminated.has(idx);
              const isSelected = selectedIdx === idx;
              const isCorrect = idx === question.correct;
              let cls = "p-4 rounded-2xl border-2 font-bold text-base text-left transition-all ";
              if (isElim) cls += "border-border/20 bg-card/20 text-muted-foreground/30 cursor-not-allowed";
              else if (!answered) cls += "border-primary/40 bg-card/60 hover:border-primary hover:bg-primary/15 cursor-pointer active:scale-95";
              else if (isCorrect) cls += "border-green-400 bg-green-500/20 text-green-300";
              else if (isSelected) cls += "border-destructive bg-destructive/20 text-destructive";
              else cls += "border-border/30 bg-card/30 text-muted-foreground/50";

              return (
                <motion.button key={idx} whileHover={!answered && !isElim ? { scale: 1.02 } : {}} className={cls} onClick={() => handleAnswer(idx)}>
                  <span className="font-black mr-2 text-primary">{LABELS[idx]}:</span>
                  {isElim ? "—" : opt}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Prize ladder */}
        <div className="lg:w-36 flex flex-row lg:flex-col-reverse gap-1 overflow-x-auto lg:overflow-visible py-1">
          {prizeLabels.map((prize, i) => (
            <div key={i} className={`flex-shrink-0 text-center text-sm px-3 py-1.5 rounded-lg font-black transition-all ${
              i === currentQ ? "bg-primary/30 border border-primary text-primary" :
              i < currentQ ? "text-green-400/70" :
              "text-muted-foreground/50"
            }`}>
              {prize}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
