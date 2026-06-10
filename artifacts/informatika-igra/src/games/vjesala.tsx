import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HANGMAN_WORDS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const ALPHABET = "ABCČĆDĐEFGHIJKLMNOPQRSŠTUVWXYZŽ".split("");

function HangmanDrawing({ wrongs }: { wrongs: number }) {
  return (
    <svg viewBox="0 0 120 140" className="w-36 h-40 mx-auto">
      <line x1="10" y1="130" x2="110" y2="130" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="130" x2="30" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="10" x2="80" y2="10" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      <line x1="80" y1="10" x2="80" y2="25" stroke="hsl(var(--muted-foreground))" strokeWidth="4" strokeLinecap="round" />
      {wrongs >= 1 && <circle cx="80" cy="36" r="11" stroke="hsl(var(--destructive))" strokeWidth="3" fill="hsl(var(--card))" />}
      {wrongs >= 1 && <circle cx="76" cy="34" r="2" fill="hsl(var(--destructive))" />}
      {wrongs >= 1 && <circle cx="84" cy="34" r="2" fill="hsl(var(--destructive))" />}
      {wrongs >= 2 && <line x1="80" y1="47" x2="80" y2="87" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {wrongs >= 3 && <line x1="80" y1="57" x2="60" y2="72" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {wrongs >= 4 && <line x1="80" y1="57" x2="100" y2="72" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {wrongs >= 5 && <line x1="80" y1="87" x2="60" y2="112" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
      {wrongs >= 6 && <line x1="80" y1="87" x2="100" y2="112" stroke="hsl(var(--destructive))" strokeWidth="3" strokeLinecap="round" />}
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
  const [hints, setHints] = useState<string[]>([]);
  const [solvedWords, setSolvedWords] = useState(0);

  const { word, hint } = HANGMAN_WORDS[wordIdx];
  const wordUpper = word.toUpperCase();
  const wordChars = Array.from(new Set(wordUpper.split("")));
  const wrongGuesses = [...guessed].filter((l) => !wordUpper.includes(l));
  const isWon = wordChars.every((l) => guessed.has(l));
  const isLost = wrongGuesses.length >= 6;

  const handleGuess = (letter: string) => {
    if (guessed.has(letter) || isWon || isLost) return;
    const newGuessed = new Set([...guessed, letter]);
    setGuessed(newGuessed);

    const correct = wordUpper.includes(letter);
    if (correct) {
      const newIsWon = wordChars.every((l) => newGuessed.has(l));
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
    setScore((s) => Math.max(0, s - 5));
    setHints((h) => [...h, hint]);
  };

  const nextWord = () => {
    if (wordIdx + 1 < HANGMAN_WORDS.length) {
      setWordIdx((i) => i + 1);
      setGuessed(new Set());
      setHints([]);
    } else {
      setShowComplete(true);
      onScore(score, true);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Vješala" score={score} onHint={handleHint} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => { setShowCelebration(false); nextWord(); }} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center gap-4 p-4 max-w-lg mx-auto w-full">
        <div className="text-base text-muted-foreground font-bold">
          Riječ {wordIdx + 1}/{HANGMAN_WORDS.length}
        </div>

        <HangmanDrawing wrongs={wrongGuesses.length} />

        {hints.length > 0 && (
          <div className="space-y-1 w-full">
            {hints.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-2 text-sm text-accent font-bold"
              >
                💡 Savjet {i + 1}: {h}
              </motion.div>
            ))}
          </div>
        )}

        {/* Word display */}
        <div className="flex gap-2 flex-wrap justify-center mt-2">
          {Array.from(wordUpper).map((letter, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-11 h-14 border-b-3 border-b-[3px] border-primary flex items-end justify-center pb-1">
                <AnimatePresence>
                  {guessed.has(letter) && (
                    <motion.span
                      initial={{ scale: 0, y: -10 }}
                      animate={{ scale: 1, y: 0 }}
                      className="text-2xl font-black text-white"
                    >
                      {letter}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>

        {isLost && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center bg-destructive/10 border border-destructive/30 rounded-2xl p-4 w-full">
            <p className="text-destructive font-black text-xl mb-1">Izgubio/la si!</p>
            <p className="text-muted-foreground font-bold mb-3">Odgovor: <span className="text-white font-black">{wordUpper}</span></p>
            <button onClick={nextWord} className="bg-primary text-primary-foreground font-black text-lg px-8 py-3 rounded-xl hover:opacity-90 transition-opacity">
              Nastavi
            </button>
          </motion.div>
        )}

        {/* Wrong letters */}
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
        <div className="grid grid-cols-9 gap-1.5 w-full mt-auto">
          {ALPHABET.map((letter) => {
            const isGuessedLetter = guessed.has(letter);
            const isWrong = wrongGuesses.includes(letter);
            return (
              <motion.button
                key={letter}
                whileTap={{ scale: 0.82 }}
                disabled={isGuessedLetter || isWon || isLost}
                onClick={() => handleGuess(letter)}
                className={`h-10 rounded-lg font-black text-sm transition-all ${
                  isWrong
                    ? "bg-destructive/20 text-destructive border-2 border-destructive/40"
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
