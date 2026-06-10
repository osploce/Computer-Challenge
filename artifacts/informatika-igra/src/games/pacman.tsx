import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { PACMAN_QUESTIONS } from "@/data/game-content";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const CELL_SIZE = 44;
const COLS = 11;
const ROWS = 11;

const MAZE_BASE = [
  [1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,1],
  [1,0,1,0,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,1,0,1,0,0,0,1],
  [1,1,1,0,1,0,1,0,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1],
];

// Per-question correct/wrong dot positions [row, col, isCorrect, questionIdx]
const QUESTION_DOTS: [number, number, boolean, number][] = [
  [1, 1, true, 0],  [1, 8, false, 0],
  [3, 2, true, 1],  [3, 8, false, 1],
  [7, 1, true, 2],  [7, 9, false, 2],
  [9, 2, true, 3],  [9, 7, false, 3],
  [5, 9, true, 4],  [9, 9, false, 4],
];

type Dir = "up" | "down" | "left" | "right";
const LEVEL = "pacman";

function PacmanSVG({ dir, mouth }: { dir: Dir; mouth: boolean }) {
  const angle = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg viewBox="0 0 40 40" width={38} height={38} style={{ transform: `rotate(${angle}deg)` }}>
      {mouth ? (
        <path d="M20,20 L38,10 A20,20 0 1,0 38,30 Z" fill="#ffd700" />
      ) : (
        <circle cx="20" cy="20" r="18" fill="#ffd700" />
      )}
      <circle cx="25" cy="14" r="2.5" fill="#1a0035" />
    </svg>
  );
}

// Dot colors per question index
const DOT_COLORS = [
  { correct: "#00e5ff", wrong: "#ff1493" },
  { correct: "#7fff00", wrong: "#ff6600" },
  { correct: "#bf5fff", wrong: "#ffd700" },
  { correct: "#00e5ff", wrong: "#ff6600" },
  { correct: "#7fff00", wrong: "#ff1493" },
];

export function PacmanGame({ onScore }: Props) {
  const saved = useMemo(() => loadGameState<{
    removedDots: string[]; pos: { r: number; c: number }; score: number; currentQIdx: number;
  }>(LEVEL), []);

  const [removedDots, setRemovedDots] = useState<Set<string>>(new Set(saved?.removedDots ?? []));
  const [pos, setPos] = useState(saved?.pos ?? { r: 5, c: 5 });
  const [score, setScore] = useState(saved?.score ?? 0);
  const [currentQIdx, setCurrentQIdx] = useState(saved?.currentQIdx ?? 0);
  const [direction, setDirection] = useState<Dir>("right");
  const [mouthOpen, setMouthOpen] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setMouthOpen((o) => !o), 180);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    saveGameState(LEVEL, { removedDots: [...removedDots], pos, score, currentQIdx });
  }, [removedDots, pos, score, currentQIdx]);

  const activeDots = useMemo(() => {
    return QUESTION_DOTS.filter((d) => d[3] === currentQIdx && !removedDots.has(`${d[0]}-${d[1]}`));
  }, [currentQIdx, removedDots]);

  const currentColors = DOT_COLORS[currentQIdx % DOT_COLORS.length];
  const currentQ = PACMAN_QUESTIONS[currentQIdx];

  const movePlayer = useCallback((dr: number, dc: number, dir: Dir) => {
    setDirection(dir);
    setPos((prev) => {
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return prev;
      if (MAZE_BASE[nr][nc] === 1) return prev;

      // Check dot collision
      const hitDot = QUESTION_DOTS.find(
        (d) => d[0] === nr && d[1] === nc && d[3] === currentQIdx && !removedDots.has(`${nr}-${nc}`)
      );

      if (hitDot) {
        const [, , isCorrect] = hitDot;
        setRemovedDots((rd) => new Set([...rd, `${nr}-${nc}`]));

        if (isCorrect) {
          setScore((s) => s + 10);
          setShowCelebration(true);
          const nextQIdx = currentQIdx + 1;
          if (nextQIdx >= PACMAN_QUESTIONS.length) {
            setTimeout(() => {
              clearGameState(LEVEL);
              setShowComplete(true);
              onScore(score + 10, true);
            }, 1000);
          } else {
            setCurrentQIdx(nextQIdx);
          }
        } else {
          setScore((s) => Math.max(0, s - 5));
          setShowWrong(true);
        }
      }

      return { r: nr, c: nc };
    });
  }, [currentQIdx, removedDots, score, onScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp") movePlayer(-1, 0, "up");
      else if (e.key === "ArrowDown") movePlayer(1, 0, "down");
      else if (e.key === "ArrowLeft") movePlayer(0, -1, "left");
      else if (e.key === "ArrowRight") movePlayer(0, 1, "right");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [movePlayer]);

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Pacman Labirint" score={score} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4">
        {/* Question panel — always visible */}
        {currentQ && (
          <motion.div
            key={currentQIdx}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md bg-card/90 border-2 border-primary/50 rounded-2xl p-4 shadow-lg shadow-primary/10"
          >
            <p className="text-xs text-primary font-black uppercase tracking-wider mb-2">
              Pitanje {currentQIdx + 1}/{PACMAN_QUESTIONS.length}
            </p>
            <p className="text-lg font-display font-black text-white text-center mb-3">{currentQ.question}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 rounded-xl p-2 border" style={{ borderColor: currentColors.correct + "66", background: currentColors.correct + "15" }}>
                <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: currentColors.correct, boxShadow: `0 0 8px ${currentColors.correct}` }} />
                <span className="font-black text-sm text-white">{currentQ.correctAnswer}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl p-2 border" style={{ borderColor: currentColors.wrong + "66", background: currentColors.wrong + "15" }}>
                <div className="w-5 h-5 rounded-full flex-shrink-0" style={{ backgroundColor: currentColors.wrong, boxShadow: `0 0 8px ${currentColors.wrong}` }} />
                <span className="font-black text-sm text-white">{currentQ.wrongAnswer}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Maze */}
        <div
          className="relative border-2 border-primary/30 rounded-xl overflow-hidden bg-indigo-950"
          style={{ width: COLS * CELL_SIZE, height: ROWS * CELL_SIZE }}
        >
          {MAZE_BASE.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos.r === r && pos.c === c;
              const dot = QUESTION_DOTS.find((d) => d[0] === r && d[1] === c && d[3] === currentQIdx);
              const dotVisible = dot && !removedDots.has(`${r}-${c}`);
              const colors = dotVisible ? (dot[2] ? currentColors.correct : currentColors.wrong) : null;

              return (
                <div
                  key={`${r}-${c}`}
                  className="absolute"
                  style={{ left: c * CELL_SIZE, top: r * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE }}
                >
                  {cell === 1 && <div className="w-full h-full bg-indigo-900 border border-indigo-700/70" />}
                  {dotVisible && colors && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: colors, boxShadow: `0 0 10px ${colors}, 0 0 20px ${colors}66` }}
                      />
                    </div>
                  )}
                  {isPlayer && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <PacmanSVG dir={direction} mouth={mouthOpen} />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* D-pad */}
        <div className="grid grid-cols-3 gap-2">
          <div />
          <button onClick={() => movePlayer(-1, 0, "up")} className="bg-card border-2 border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/60 transition-colors active:scale-90">
            <ArrowUp className="w-6 h-6 text-white" />
          </button>
          <div />
          <button onClick={() => movePlayer(0, -1, "left")} className="bg-card border-2 border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/60 transition-colors active:scale-90">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <button onClick={() => movePlayer(1, 0, "down")} className="bg-card border-2 border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/60 transition-colors active:scale-90">
            <ArrowDown className="w-6 h-6 text-white" />
          </button>
          <button onClick={() => movePlayer(0, 1, "right")} className="bg-card border-2 border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/60 transition-colors active:scale-90">
            <ArrowRight className="w-6 h-6 text-white" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground font-bold">Koristi strelice na tipkovnici ili gumbe</p>
      </div>
    </div>
  );
}
