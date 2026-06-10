import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MILIONAR_QUESTIONS } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { Trophy, Zap, Users, HelpCircle } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

export function MilionarGame({ onScore }: Props) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [lifelines, setLifelines] = useState({ fiftyFifty: true, hint: true, audience: true });
  const [audienceData, setAudienceData] = useState<number[] | null>(null);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const question = MILIONAR_QUESTIONS[currentQ];

  const handleAnswer = (idx: number) => {
    if (answered || eliminated.has(idx)) return;
    setSelectedIdx(idx);
    setAnswered(true);

    if (idx === question.correct) {
      const pts = Math.max(10, Math.floor(question.value / 100));
      setScore((s) => s + pts);
      setShowCelebration(true);
    } else {
      const banked = currentQ > 0 ? Math.max(10, Math.floor(MILIONAR_QUESTIONS[currentQ - 1].value / 100)) : 0;
      setGameOver(true);
      onScore(banked, currentQ >= 10);
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= MILIONAR_QUESTIONS.length) {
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
    if (!lifelines.fiftyFifty) return;
    setLifelines((l) => ({ ...l, fiftyFifty: false }));
    setScore((s) => Math.max(0, s - 5));
    const wrong = [0, 1, 2, 3].filter((i) => i !== question.correct);
    const toElim = wrong.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(new Set(toElim));
  };

  const useHintLifeline = () => {
    if (!lifelines.hint) return;
    setLifelines((l) => ({ ...l, hint: false }));
    setScore((s) => Math.max(0, s - 5));
  };

  const useAudience = () => {
    if (!lifelines.audience) return;
    setLifelines((l) => ({ ...l, audience: false }));
    setScore((s) => Math.max(0, s - 5));
    const data = [0, 1, 2, 3].map((i) => i === question.correct ? 60 + Math.floor(Math.random() * 20) : Math.floor(Math.random() * 15));
    const total = data.reduce((a, b) => a + b, 0);
    setAudienceData(data.map((d) => Math.round((d / total) * 100)));
  };

  const prizeLabels = MILIONAR_QUESTIONS.map((q) =>
    q.value >= 1000 ? `${(q.value / 1000).toFixed(q.value % 1000 === 0 ? 0 : 1)}K` : String(q.value)
  );

  if (gameOver) {
    return (
      <div className="flex flex-col h-full">
        <GameHeader title="Milijunas" score={score} />
        <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6 text-center">
          <Trophy className="w-20 h-20 text-yellow-400/30 mx-auto" />
          <h2 className="text-3xl font-display font-black text-white">Kraj igre!</h2>
          <p className="text-muted-foreground">Dosao si do pitanja {currentQ + 1}</p>
          <div className="text-5xl font-black text-primary">{score} bod.</div>
          <button
            onClick={() => { setCurrentQ(0); setScore(0); setGameOver(false); setAnswered(false); setSelectedIdx(null); setEliminated(new Set()); setAudienceData(null); setLifelines({ fiftyFifty: true, hint: true, audience: true }); }}
            className="bg-primary text-primary-foreground font-black text-xl px-8 py-4 rounded-2xl hover:opacity-90"
          >
            Pokusaj ponovo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Milijunas" score={score} />
      <Celebration show={showCelebration} message="Tocno!" points={Math.max(10, Math.floor(question.value / 100))} onDone={() => { setShowCelebration(false); handleNext(); }} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-4xl mx-auto w-full">
        {/* Main game area */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Question */}
          <div className="bg-card/80 border-2 border-primary/30 rounded-2xl p-6 text-center">
            <p className="text-xs text-primary font-black uppercase tracking-wider mb-2">
              Pitanje {currentQ + 1} — {question.value.toLocaleString()} bodova
            </p>
            <p className="text-xl font-display font-black text-white leading-snug">{question.question}</p>
          </div>

          {/* Lifelines */}
          <div className="flex gap-2 justify-center">
            <button
              onClick={useFiftyFifty}
              disabled={!lifelines.fiftyFifty || answered}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${lifelines.fiftyFifty ? "border-accent/50 text-accent hover:bg-accent/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}
            >
              <Zap className="w-4 h-4" /> 50:50
            </button>
            <button
              onClick={useAudience}
              disabled={!lifelines.audience || answered}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${lifelines.audience ? "border-secondary/50 text-secondary hover:bg-secondary/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}
            >
              <Users className="w-4 h-4" /> Publika
            </button>
            <button
              onClick={useHintLifeline}
              disabled={!lifelines.hint || answered}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${lifelines.hint ? "border-primary/50 text-primary hover:bg-primary/10" : "border-border/30 text-muted-foreground/30 cursor-not-allowed"}`}
            >
              <HelpCircle className="w-4 h-4" /> Savjet
            </button>
          </div>

          {!lifelines.hint && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-primary/10 border border-primary/30 rounded-xl px-4 py-2 text-sm text-primary font-bold text-center"
            >
              Savjet: {question.hint}
            </motion.div>
          )}

          {audienceData && (
            <div className="bg-card/60 border border-border/30 rounded-xl p-4">
              <p className="text-xs font-black text-muted-foreground mb-3">Glasovi publike:</p>
              <div className="flex gap-2 items-end justify-center h-16">
                {audienceData.map((pct, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 flex-1">
                    <span className="text-xs font-bold text-muted-foreground">{pct}%</span>
                    <div className="w-full rounded-t-lg bg-primary/60" style={{ height: `${pct}%`, minHeight: 4 }} />
                    <span className="text-xs font-black">{["A", "B", "C", "D"][i]}</span>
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
              let cls = "p-4 rounded-2xl border-2 font-bold text-sm text-left transition-all ";
              if (isElim) cls += "border-border/20 bg-card/20 text-muted-foreground/30 cursor-not-allowed";
              else if (!answered) cls += "border-primary/40 bg-card/60 hover:border-primary hover:bg-primary/10 cursor-pointer active:scale-95";
              else if (isCorrect) cls += "border-green-500 bg-green-500/20 text-green-400";
              else if (isSelected) cls += "border-destructive bg-destructive/20 text-destructive";
              else cls += "border-border/30 bg-card/30 text-muted-foreground/50";

              return (
                <motion.button key={idx} whileHover={!answered && !isElim ? { scale: 1.02 } : {}} className={cls} onClick={() => handleAnswer(idx)}>
                  <span className="font-black mr-2">{["A", "B", "C", "D"][idx]}:</span> {isElim ? "—" : opt}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Prize ladder */}
        <div className="lg:w-36 flex flex-row lg:flex-col-reverse gap-1 overflow-x-auto lg:overflow-visible">
          {prizeLabels.map((prize, i) => (
            <div
              key={i}
              className={`flex-shrink-0 text-center text-xs px-2 py-1 rounded-lg font-black transition-all ${
                i === currentQ ? "bg-primary/30 border border-primary text-primary" :
                i < currentQ ? "text-green-400/70" :
                "text-muted-foreground/50"
              }`}
            >
              {prize}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
