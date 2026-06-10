import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HANGMAN_WORDS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

const ALPHABET = "ABCČĆDĐEFGHIJKLMNOPQRSŠTUVWXYZŽ".split("");
const LEVEL = "vjesala";
const MAX_WRONG = 10;

function HangmanDrawing({ wrongs }: { wrongs: number }) {
  return (
    <svg viewBox="0 0 120 160" className="w-36 h-44 mx-auto">
      <line x1="10" y1="150" x2="110" y2="150" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="150" x2="30" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="10" x2="80" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="80" y1="10" x2="80" y2="25" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      {/* Head */}
      {wrongs >= 1 && <circle cx="80" cy="36" r="11" stroke="hsl(var(--destructive))" strokeWidth="3" fill="hsl(var(--card))" />}
      {wrongs >= 1 && <circle cx="76" cy="34" r="2" fill="hsl(var(--destructive))" />}
      {wrongs >= 1 && <circle cx="84" cy="34" r="2" fill="hsl(var(--destructive))" />}
      {/* Body */}
      {wrongs >= 2 && <line x1="80" y1="47" x2="80" y2="90" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left arm */}
      {wrongs >= 3 && <line x1="80" y1="58" x2="60" y2="74" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right arm */}
      {wrongs >= 4 && <line x1="80" y1="58" x2="100" y2="74" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left leg */}
      {wrongs >= 5 && <line x1="80" y1="90" x2="60" y2="115" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right leg */}
      {wrongs >= 6 && <line x1="80" y1="90" x2="100" y2="115" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left foot */}
      {wrongs >= 7 && <line x1="60" y1="115" x2="50" y2="120" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right foot */}
      {wrongs >= 8 && <line x1="100" y1="115" x2="110" y2="120" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left hand */}
      {wrongs >= 9 && <line x1="60" y1="74" x2="52" y2="68" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right hand */}
      {wrongs >= 10 && <line x1="100" y1="74" x2="108" y2="68" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

export function VjesalaGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const saved = useMemo(() => loadGameState<{
    wordIdx: number; guessed: string[]; score: number; revealedLetters: string[];
  }>(LEVEL), []);

  const [wordIdx, setWordIdx] = useState(saved?.wordIdx ?? 0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set(saved?.guessed ?? []));
  const [score, setScore] = useState(saved?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [revealedLetters, setRevealedLetters] = useState<string[]>(saved?.revealedLetters ?? []);

  useEffect(() => {
    saveGameState(LEVEL, { wordIdx, guessed: [...guessed], score, revealedLetters });
  }, [wordIdx, guessed, score, revealedLetters]);

  const { word, hint } = HANGMAN_WORDS[wordIdx];
  const wordUpper = word.toUpperCase();
  const uniqueLetters = Array.from(new Set(wordUpper.split("")));
  const wrongGuesses = [...guessed].filter((l) => !wordUpper.includes(l));
  const isWon = uniqueLetters.every((l) => guessed.has(l));
  const isLost = wrongGuesses.length >= MAX_WRONG;

  const handleGuess = (letter: string) => {
    if (guessed.has(letter) || isWon || isLost || paused) return;
    const newGuessed = new Set([...guessed, letter]);
    setGuessed(newGuessed);
    if (wordUpper.includes(letter)) {
      const won = uniqueLetters.every((l) => newGuessed.has(l));
      if (won) { setScore((s) => s + 10); setShowCelebration(true); }
    } else {
      setScore((s) => Math.max(0, s - 5));
      setShowWrong(true);
    }
  };

  const handleHint = () => {
    const notYetRevealed = uniqueLetters.filter((l) => !guessed.has(l));
    if (notYetRevealed.length === 0) { nextWord(); return; }
    const pick = notYetRevealed[Math.floor(Math.random() * notYetRevealed.length)];
    const newRevealedLetters = [...revealedLetters, pick];
    setRevealedLetters(newRevealedLetters);
    const newGuessed = new Set([...guessed, pick]);
    setGuessed(newGuessed);
    setScore((s) => Math.max(0, s - 5));
    const allDone = uniqueLetters.every((l) => newGuessed.has(l));
    if (allDone) { setScore((s) => s + 10); setShowCelebration(true); }
  };

  const nextWord = () => {
    const newIdx = wordIdx + 1;
    if (newIdx >= HANGMAN_WORDS.length) {
      clearGameState(LEVEL);
      setShowComplete(true);
      onScore(score, true);
    } else {
      setWordIdx(newIdx);
      setGuessed(new Set());
      setRevealedLetters([]);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Vješala" score={score} onHint={handleHint} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => { setShowCelebration(false); nextWord(); }} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center gap-3 p-4 max-w-lg mx-auto w-full">
        {/* Word list - single horizontal row */}
        <div className="w-full flex flex-row flex-wrap gap-2 justify-center">
          {HANGMAN_WORDS.map(({ word: w }, i) => (
            <span key={w} className={`text-sm font-black px-2 py-0.5 rounded-lg border ${
              i < wordIdx ? "border-green-500/40 text-green-400 line-through bg-green-500/10"
              : i === wordIdx ? "border-primary text-primary bg-primary/20"
              : "border-muted/40 text-muted-foreground"
            }`}>{w}</span>
          ))}
        </div>

        <div className="text-base text-muted-foreground font-bold">
          Pojam {wordIdx + 1}/{HANGMAN_WORDS.length} · Naputak: <span className="text-accent">{hint}</span>
        </div>

        <HangmanDrawing wrongs={wrongGuesses.length} />

        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
          <span className={wrongGuesses.length >= MAX_WRONG - 2 ? "text-destructive" : ""}>
            {wrongGuesses.length}/{MAX_WRONG} pogrešaka
          </span>
          <div className="flex gap-0.5">
            {Array.from({ length: MAX_WRONG }, (_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < wrongGuesses.length ? "bg-destructive" : "bg-muted/40"}`} />
            ))}
          </div>
        </div>

        {revealedLetters.length > 0 && (
          <div className="bg-accent/10 border border-accent/30 rounded-xl px-3 py-2 text-sm text-accent font-bold text-center w-full">
            💡 Otvorena: {revealedLetters.map((l, i) => (
              <span key={i} className="inline-block mx-1 font-black border border-accent/50 rounded-lg px-1.5">{l}</span>
            ))}
          </div>
        )}

        {/* Word display */}
        <div className="flex gap-2 flex-wrap justify-center">
          {Array.from(wordUpper).map((letter, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-10 h-12 border-b-[3px] border-primary flex items-end justify-center pb-1">
                <AnimatePresence>
                  {guessed.has(letter) && (
                    <motion.span
                      initial={{ scale: 0, y: -8 }}
                      animate={{ scale: 1, y: 0 }}
                      className={`text-2xl font-black ${revealedLetters.includes(letter) ? "text-accent" : "text-white"}`}
                    >
                      {letter}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>

        {/* Stuck safety: word won but celebration didn't fire */}
        {isWon && !showCelebration && (
          <motion.button
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            onClick={nextWord}
            className="bg-green-500 text-white font-black text-lg px-8 py-3 rounded-xl hover:opacity-90"
          >
            Nastavi →
          </motion.button>
        )}

        {isLost && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center bg-destructive/10 border border-destructive/30 rounded-2xl p-4 w-full">
            <p className="text-destructive font-black text-xl mb-1">Izgubio/la si!</p>
            <p className="text-muted-foreground font-bold mb-3">Odgovor: <span className="text-white font-black">{wordUpper}</span></p>
            <button onClick={nextWord} className="bg-primary text-primary-foreground font-black text-lg px-8 py-3 rounded-xl hover:opacity-90">
              Nastavi
            </button>
          </motion.div>
        )}

        {wrongGuesses.length > 0 && !isLost && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {wrongGuesses.map((l) => (
              <span key={l} className="text-base font-black text-destructive border-2 border-destructive/40 rounded-lg w-9 h-9 flex items-center justify-center bg-destructive/10">
                {l}
              </span>
            ))}
          </div>
        )}

        {/* Keyboard */}
        <div className="grid grid-cols-9 gap-1 w-full mt-auto">
          {ALPHABET.map((letter) => {
            const isGuessedLetter = guessed.has(letter);
            const isWrong = wrongGuesses.includes(letter);
            const isRevealed = revealedLetters.includes(letter);
            return (
              <motion.button
                key={letter}
                whileTap={{ scale: 0.82 }}
                disabled={isGuessedLetter || isWon || isLost || !!paused}
                onClick={() => handleGuess(letter)}
                className={`h-9 rounded-lg font-black text-sm transition-all ${
                  isWrong
                    ? "bg-destructive/20 text-destructive border-2 border-destructive/40"
                    : isRevealed
                    ? "bg-accent/20 text-accent border-2 border-accent/40"
                    : isGuessedLetter
                    ? "bg-green-500/20 text-green-400 border-2 border-green-500/40"
                    : "bg-card border-2 border-border/60 text-white hover:border-primary/60 hover:bg-primary/15"
                } disabled:cursor-not-allowed`}
              >
                {letter}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
