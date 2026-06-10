import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { PACMAN_QUESTIONS } from "@/data/game-content";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const CELL_SIZE = 44;
const COLS = 11;
const ROWS = 11;

// 0=path, 1=wall, 2=correct dot, 3=wrong dot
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

// Positions for question dots: [row, col, isCorrect]
const DOT_POSITIONS: [number, number, boolean][] = [
  [1, 1, true],   // correct
  [1, 8, false],  // wrong
  [3, 9, true],   // correct
  [5, 7, false],  // wrong
  [7, 1, true],   // correct
  [7, 9, false],  // wrong
  [9, 4, true],   // correct
  [9, 8, false],  // wrong
];

function buildMaze() {
  const m = MAZE_BASE.map((r) => [...r]);
  DOT_POSITIONS.forEach(([r, c, correct]) => {
    m[r][c] = correct ? 2 : 3;
  });
  return m;
}

type Dir = "up" | "down" | "left" | "right";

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

export function PacmanGame({ onScore }: Props) {
  const [maze, setMaze] = useState(buildMaze);
  const [pos, setPos] = useState({ r: 5, c: 5 });
  const [score, setScore] = useState(0);
  const [direction, setDirection] = useState<Dir>("right");
  const [mouthOpen, setMouthOpen] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [questionPopup, setQuestionPopup] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setMouthOpen((o) => !o), 180);
    return () => clearInterval(t);
  }, []);

  // Show first question on mount
  useEffect(() => {
    setQuestionPopup(PACMAN_QUESTIONS[0]?.question ?? null);
  }, []);

  const correctDots = maze.flat().filter((c) => c === 2).length;
  const totalCorrect = DOT_POSITIONS.filter(([, , ok]) => ok).length;

  const movePlayer = useCallback((dr: number, dc: number, dir: Dir) => {
    if (questionPopup) return;
    setDirection(dir);
    setPos((prev) => {
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return prev;
      if (maze[nr][nc] === 1) return prev;

      const cell = maze[nr][nc];
      if (cell === 2) {
        setMaze((m) => m.map((row, ri) => row.map((cv, ci) => ri === nr && ci === nc ? 0 : cv)));
        setScore((s) => s + 10);
        setShowCelebration(true);
        const remaining = maze.flat().filter((v) => v === 2).length;
        if (remaining <= 1) {
          setTimeout(() => { setShowComplete(true); onScore(score + 10, true); }, 1500);
        } else {
          const nextQ = PACMAN_QUESTIONS[currentQIdx + 1];
          if (nextQ) {
            setTimeout(() => { setCurrentQIdx((i) => i + 1); setQuestionPopup(nextQ.question); }, 900);
          }
        }
      } else if (cell === 3) {
        setMaze((m) => m.map((row, ri) => row.map((cv, ci) => ri === nr && ci === nc ? 0 : cv)));
        setScore((s) => Math.max(0, s - 5));
        setShowWrong(true);
      }
      return { r: nr, c: nc };
    });
  }, [maze, score, onScore, questionPopup, currentQIdx]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault();
      if (e.key === "ArrowUp") movePlayer(-1, 0, "up");
      else if (e.key === "ArrowDown") movePlayer(1, 0, "down");
      else if (e.key === "ArrowLeft") movePlayer(0, -1, "left");
      else if (e.key === "ArrowRight") movePlayer(0, 1, "right");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [movePlayer]);

  const currentQ = PACMAN_QUESTIONS[currentQIdx];

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Pacman Labirint" score={score} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4">
        {/* Question panel */}
        <AnimatePresence>
          {questionPopup && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md bg-card/90 border-2 border-primary/50 rounded-2xl p-4 text-center shadow-lg shadow-primary/10"
            >
              <p className="text-xs text-primary font-black uppercase tracking-wider mb-1">Pitanje {currentQIdx + 1}/{PACMAN_QUESTIONS.length}</p>
              <p className="text-lg font-display font-black text-white mb-3">{questionPopup}</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 bg-primary/15 border border-primary/40 rounded-xl p-2">
                  <div className="w-4 h-4 rounded-full bg-primary flex-shrink-0 shadow-[0_0_6px_hsl(var(--primary))]" />
                  <span className="text-primary font-black text-sm">{currentQ?.correctAnswer}</span>
                </div>
                <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-xl p-2">
                  <div className="w-4 h-4 rounded-full bg-destructive flex-shrink-0 shadow-[0_0_6px_hsl(var(--destructive))]" />
                  <span className="text-destructive font-black text-sm">{currentQ?.wrongAnswer}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-bold">Idi do <span className="text-primary">PLAVE</span> točke za točan odgovor!</p>
              <button
                className="mt-3 bg-primary text-primary-foreground font-black px-6 py-2 rounded-xl text-sm hover:opacity-90"
                onClick={() => setQuestionPopup(null)}
              >
                Kreni!
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-6 text-sm font-bold">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-primary shadow-[0_0_6px_hsl(var(--primary))]" />
            <span className="text-primary font-black">Točno (+10)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-destructive shadow-[0_0_6px_hsl(var(--destructive))]" />
            <span className="text-destructive font-black">Pogrešno (-5)</span>
          </div>
          <span className="text-muted-foreground font-bold">{totalCorrect - correctDots}/{totalCorrect}</span>
        </div>

        {/* Maze */}
        <div
          className="relative border-2 border-primary/30 rounded-xl overflow-hidden bg-indigo-950"
          style={{ width: COLS * CELL_SIZE, height: ROWS * CELL_SIZE }}
        >
          {maze.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos.r === r && pos.c === c;
              return (
                <div
                  key={`${r}-${c}`}
                  className="absolute"
                  style={{ left: c * CELL_SIZE, top: r * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE }}
                >
                  {cell === 1 && (
                    <div className="w-full h-full bg-indigo-900 border border-indigo-700/70" />
                  )}
                  {cell === 2 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)),0_0_20px_hsl(var(--primary)/0.5)]" />
                    </div>
                  )}
                  {cell === 3 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-destructive shadow-[0_0_10px_hsl(var(--destructive)),0_0_20px_hsl(var(--destructive)/0.5)]" />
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
