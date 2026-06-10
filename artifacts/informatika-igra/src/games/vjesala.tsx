import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HANGMAN_WORDS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function HangmanDrawing({ wrongs }: { wrongs: number }) {
  return (
    <svg viewBox="0 0 120 140" className="w-32 h-36 mx-auto">
      {/* Gallows */}
      <line x1="10" y1="130" x2="110" y2="130" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="130" x2="30" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="10" x2="80" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="80" y1="10" x2="80" y2="25" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      {/* Head */}
      {wrongs >= 1 && <circle cx="80" cy="35" r="10" stroke="hsl(var(--destructive))" strokeWidth="3" fill="none" />}
      {/* Body */}
      {wrongs >= 2 && <line x1="80" y1="45" x2="80" y2="85" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left arm */}
      {wrongs >= 3 && <line x1="80" y1="55" x2="60" y2="70" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right arm */}
      {wrongs >= 4 && <line x1="80" y1="55" x2="100" y2="70" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Left leg */}
      {wrongs >= 5 && <line x1="80" y1="85" x2="60" y2="110" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {/* Right leg */}
      {wrongs >= 6 && <line x1="80" y1="85" x2="100" y2="110" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

export function VjesalaGame({ onScore }: Props) {
  const [wordIdx, setWordIdx] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [solvedWords, setSolvedWords] = useState(0);

  const { word, hint } = HANGMAN_WORDS[wordIdx];
  const wordUpper = word.toUpperCase();
  const wrongGuesses = [...guessed].filter((l) => !wordUpper.includes(l));
  const correctGuesses = [...guessed].filter((l) => wordUpper.includes(l));
  const isWon = wordUpper.split("").every((l) => guessed.has(l));
  const isLost = wrongGuesses.length >= 6;

  const handleGuess = (letter: string) => {
    if (guessed.has(letter) || isWon || isLost) return;
    const newGuessed = new Set([...guessed, letter]);
    setGuessed(newGuessed);

    const correct = wordUpper.includes(letter);
    if (correct) {
      const newIsWon = wordUpper.split("").every((l) => newGuessed.has(l));
      if (newIsWon) {
        setScore((s) => s + 10);
        setShowCelebration(true);
        const newSolved = solvedWords + 1;
        setSolvedWords(newSolved);
        if (newSolved >= HANGMAN_WORDS.length) {
          onScore(score + 10, true);
        }
      }
    } else {
      setScore((s) => Math.max(0, s - 5));
      setShowWrong(true);
    }
  };

  const handleHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    setScore((s) => Math.max(0, s - 5));
  };

  const nextWord = () => {
    if (wordIdx + 1 < HANGMAN_WORDS.length) {
      setWordIdx((i) => i + 1);
      setGuessed(new Set());
      setHintUsed(false);
    } else {
      setShowComplete(true);
      onScore(score, true);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Vješala" score={score} onHint={handleHint} hintUsed={hintUsed} />
      <Celebration show={showCelebration} message="Pogodio!" points={10} onDone={() => { setShowCelebration(false); nextWord(); }} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center gap-4 p-4 max-w-lg mx-auto w-full">
        <div className="text-sm text-muted-foreground font-bold">
          Riječ {wordIdx + 1}/{HANGMAN_WORDS.length}
        </div>

        <HangmanDrawing wrongs={wrongGuesses.length} />

        {hintUsed && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-2 text-sm text-accent font-bold"
          >
            Savjet: {hint}
          </motion.div>
        )}

        {/* Word display */}
        <div className="flex gap-2 flex-wrap justify-center">
          {wordUpper.split("").map((letter, i) => (
            <div
              key={i}
              className="w-10 h-12 border-b-2 border-primary flex items-end justify-center pb-1"
            >
              <AnimatePresence>
                {guessed.has(letter) && (
                  <motion.span
                    initial={{ scale: 0, y: -10 }}
                    animate={{ scale: 1, y: 0 }}
                    className="text-xl font-black text-white"
                  >
                    {letter}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {isLost && (
          <div className="text-center">
            <p className="text-destructive font-black text-lg">Izgubio si! Odgovor: {wordUpper}</p>
            <button onClick={nextWord} className="mt-2 bg-primary text-primary-foreground font-black px-6 py-2 rounded-xl">
              Sljedece
            </button>
          </div>
        )}

        {/* Wrong letters */}
        {wrongGuesses.length > 0 && (
          <div className="flex flex-wrap gap-1 justify-center">
            {wrongGuesses.map((l) => (
              <span key={l} className="text-sm font-bold text-destructive border border-destructive/30 rounded-lg w-8 h-8 flex items-center justify-center">
                {l}
              </span>
            ))}
          </div>
        )}

        {/* Keyboard */}
        <div className="grid grid-cols-9 gap-1.5 w-full mt-auto">
          {ALPHABET.map((letter) => {
            const isGuessed = guessed.has(letter);
            const isWrong = wrongGuesses.includes(letter);
            return (
              <motion.button
                key={letter}
                whileTap={{ scale: 0.85 }}
                disabled={isGuessed || isWon || isLost}
                onClick={() => handleGuess(letter)}
                className={`h-9 rounded-lg font-black text-sm transition-all ${
                  isWrong
                    ? "bg-destructive/20 text-destructive border border-destructive/30"
                    : isGuessed
                    ? "bg-green-500/20 text-green-500 border border-green-500/30"
                    : "bg-card border border-border/50 text-white hover:border-primary/50 hover:bg-primary/10"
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
