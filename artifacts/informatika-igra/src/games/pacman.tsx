import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const CELL_SIZE = 40;
const COLS = 11;
const ROWS = 11;

// 0=path, 1=wall, 2=correct answer dot, 3=wrong answer dot
const MAZE_TEMPLATE = [
  [1,1,1,1,1,1,1,1,1,1,1],
  [1,2,0,0,1,0,0,0,3,0,1],
  [1,0,1,0,1,0,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,0,2,1],
  [1,0,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,1,0,1,3,0,0,1],
  [1,1,1,0,1,0,1,0,1,1,1],
  [1,2,0,0,0,0,0,0,0,3,1],
  [1,0,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,2,1],
  [1,1,1,1,1,1,1,1,1,1,1],
];

export function PacmanGame({ onScore }: Props) {
  const [maze, setMaze] = useState(() => MAZE_TEMPLATE.map((r) => [...r]));
  const [pos, setPos] = useState({ r: 1, c: 1 });
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [direction, setDirection] = useState<"up" | "down" | "left" | "right">("right");
  const [mouthOpen, setMouthOpen] = useState(true);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintUsedRef = useRef(false);

  // Mouth animation
  useEffect(() => {
    const t = setInterval(() => setMouthOpen((o) => !o), 200);
    return () => clearInterval(t);
  }, []);

  const movePlayer = useCallback((dr: number, dc: number, dir: "up" | "down" | "left" | "right") => {
    setDirection(dir);
    setPos((prev) => {
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return prev;
      if (maze[nr][nc] === 1) return prev;

      const cell = maze[nr][nc];
      if (cell === 2) {
        // Correct answer dot
        setMaze((m) => m.map((row, ri) => row.map((c, ci) => ri === nr && ci === nc ? 0 : c)));
        setScore((s) => s + 10);
        setShowCelebration(true);
        // Check if all dots collected
        const remaining = maze.flat().filter((c) => c === 2).length;
        if (remaining <= 1) {
          setTimeout(() => { setShowComplete(true); onScore(score + 10, true); }, 2000);
        }
      } else if (cell === 3) {
        // Wrong answer dot
        setMaze((m) => m.map((row, ri) => row.map((c, ci) => ri === nr && ci === nc ? 0 : c)));
        setScore((s) => Math.max(0, s - 5));
      }
      return { r: nr, c: nc };
    });
  }, [maze, score, onScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      if (e.key === "ArrowUp") movePlayer(-1, 0, "up");
      else if (e.key === "ArrowDown") movePlayer(1, 0, "down");
      else if (e.key === "ArrowLeft") movePlayer(0, -1, "left");
      else if (e.key === "ArrowRight") movePlayer(0, 1, "right");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [movePlayer]);

  const correctDots = maze.flat().filter((c) => c === 2).length;
  const totalCorrect = MAZE_TEMPLATE.flat().filter((c) => c === 2).length;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Pacman Labirint" score={score} />
      <Celebration show={showCelebration} message="Skupljeno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4">
        <div className="flex items-center gap-6 text-sm font-bold">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-primary" />
            <span className="text-primary">Tocno (+10)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-destructive" />
            <span className="text-destructive">Pogresno (-5)</span>
          </div>
          <span className="text-muted-foreground">
            {totalCorrect - correctDots}/{totalCorrect} skupljeno
          </span>
        </div>

        {/* Maze */}
        <div
          className="relative border-2 border-primary/30 rounded-xl overflow-hidden"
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
                    <div className="w-full h-full bg-indigo-900/80 border border-indigo-700/50" />
                  )}
                  {cell === 2 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-4 h-4 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
                    </div>
                  )}
                  {cell === 3 && (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="w-4 h-4 rounded-full bg-destructive shadow-[0_0_8px_hsl(var(--destructive))]" />
                    </div>
                  )}
                  {isPlayer && (
                    <motion.div
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ repeat: Infinity, duration: 0.3 }}
                    >
                      <svg viewBox="0 0 40 40" width={36} height={36}>
                        <path
                          d={
                            mouthOpen
                              ? `M20,20 L36,${direction === "right" ? "10" : direction === "left" ? "30" : direction === "up" ? "4" : "36"} A16,16 0 1,${direction === "right" || direction === "up" ? "1" : "0"} 36,${direction === "right" ? "30" : direction === "left" ? "10" : direction === "up" ? "36" : "4"} Z`
                              : "M20,4 A16,16 0 1,1 20,36 A16,16 0 1,1 20,4"
                          }
                          fill="hsl(var(--accent))"
                        />
                        <circle cx="20" cy="14" r="2.5" fill="hsl(var(--card))" />
                      </svg>
                    </motion.div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* D-pad controls */}
        <div className="grid grid-cols-3 gap-2 mt-2">
          <div />
          <button onClick={() => movePlayer(-1, 0, "up")} className="bg-card border border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-colors active:scale-95">
            <ArrowUp className="w-5 h-5 text-white" />
          </button>
          <div />
          <button onClick={() => movePlayer(0, -1, "left")} className="bg-card border border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-colors active:scale-95">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <button onClick={() => movePlayer(1, 0, "down")} className="bg-card border border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-colors active:scale-95">
            <ArrowDown className="w-5 h-5 text-white" />
          </button>
          <button onClick={() => movePlayer(0, 1, "right")} className="bg-card border border-border/50 rounded-xl p-3 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-colors active:scale-95">
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground font-bold">Koristi strelice ili tipkovnicu za kretanje</p>
      </div>
    </div>
  );
}
