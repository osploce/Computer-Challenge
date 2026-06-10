import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { TYPING_WORDS } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { Timer, Keyboard, Zap } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const TIME_LIMIT = 60;

export function UtrkaGame({ onScore }: Props) {
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [words] = useState(() => [...TYPING_WORDS].sort(() => Math.random() - 0.5));
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [started, setStarted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const onScoreRef = useRef(onScore);
  useEffect(() => { onScoreRef.current = onScore; }, [onScore]);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!started) return;
    if (timeLeft <= 0) {
      if (!completedRef.current) {
        completedRef.current = true;
        const finalScore = correctCount * 10 - wrongCount * 5;
        onScoreRef.current(Math.max(0, finalScore), true);
        setShowComplete(true);
      }
      return;
    }
    const t = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(t);
  }, [started, timeLeft, correctCount, wrongCount]);

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!started) setStarted(true);
    const val = e.target.value;

    if (val.endsWith(" ")) {
      const typed = val.trim();
      const target = words[currentWordIdx];
      if (typed === target) {
        setCorrectCount((c) => c + 1);
        setScore((s) => s + 10);
        setShowCelebration(true);
      } else if (typed.length > 0) {
        setWrongCount((c) => c + 1);
        setScore((s) => Math.max(0, s - 5));
      }
      setCurrentWordIdx((i) => (i + 1) % words.length);
      setInput("");
    } else {
      setInput(val);
    }
  }, [started, words, currentWordIdx]);

  const currentWord = words[currentWordIdx];
  const timePercent = (timeLeft / TIME_LIMIT) * 100;
  const elapsed = TIME_LIMIT - timeLeft;
  const wpm = started && elapsed > 0 ? Math.round((correctCount / (elapsed / 60))) : 0;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Utrka Tipkanja" score={score} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center justify-center gap-6 p-4 max-w-xl mx-auto w-full">
        {/* Timer */}
        <div className="w-full">
          <div className="flex justify-between text-base font-black mb-2">
            <div className="flex items-center gap-2 text-primary">
              <Timer className="w-5 h-5" />
              {timeLeft}s
            </div>
            <div className="flex items-center gap-2 text-accent">
              <Zap className="w-5 h-5" />
              {wpm} WPM
            </div>
          </div>
          <div className="h-3 bg-muted/50 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full transition-colors ${
                timeLeft > 20 ? "bg-primary" : timeLeft > 10 ? "bg-accent" : "bg-destructive"
              }`}
              style={{ width: `${timePercent}%` }}
              animate={{ width: `${timePercent}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8 text-center">
          <div>
            <div className="text-3xl font-black text-green-400">{correctCount}</div>
            <div className="text-sm text-muted-foreground font-bold">Točno</div>
          </div>
          <div>
            <div className="text-3xl font-black text-destructive">{wrongCount}</div>
            <div className="text-sm text-muted-foreground font-bold">Netočno</div>
          </div>
        </div>

        {/* Current word */}
        <div className="text-center w-full">
          <p className="text-sm text-muted-foreground font-black mb-4 uppercase tracking-wider">Utipkaj ovaj podatak:</p>
          <div className="text-5xl font-display font-black text-white tracking-wide mb-3">
            {currentWord}
          </div>
          {/* Character feedback */}
          <div className="flex justify-center gap-1 mt-2 min-h-10">
            {Array.from(currentWord).map((char, i) => {
              const typedChar = input[i];
              let color = "text-muted-foreground/40 border-b-2 border-muted/30";
              if (typedChar !== undefined) {
                color = typedChar === char ? "text-green-400 border-b-2 border-green-400" : "text-destructive border-b-2 border-destructive";
              }
              if (i === input.length) color = "text-white border-b-2 border-primary";
              return (
                <span key={i} className={`text-2xl font-black ${color} px-0.5`}>
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        {/* Next words preview */}
        <div className="flex gap-4 opacity-40">
          {words.slice(currentWordIdx + 1, currentWordIdx + 4).map((w, i) => (
            <span key={i} className="text-lg font-bold text-muted-foreground">{w}</span>
          ))}
        </div>

        {/* Input */}
        <div className="w-full">
          <div className="relative">
            <Keyboard className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
            <input
              ref={inputRef}
              autoFocus
              value={input}
              onChange={handleInput}
              disabled={timeLeft === 0}
              placeholder={!started ? "Pritisni Space za početak..." : "Utipkaj i pritisni Space..."}
              className="w-full h-16 bg-card border-2 border-primary/40 rounded-2xl pl-14 pr-4 text-xl font-bold focus:outline-none focus:border-primary text-white placeholder:text-muted-foreground/50 disabled:opacity-50"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
