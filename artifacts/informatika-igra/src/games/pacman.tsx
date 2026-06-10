import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { PACMAN_QUESTIONS, PACMAN_DOT_POSITIONS, DOT_OPTION_COLORS } from "@/data/game-content";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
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

type Dir = "up" | "down" | "left" | "right";
const LEVEL = "pacman";

function PacmanSVG({ dir, mouth }: { dir: Dir; mouth: boolean }) {
  const angle = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg viewBox="0 0 40 40" width={38} height={38} style={{ transform: `rotate(${angle}deg)` }}>
      {mouth
        ? <path d="M20,20 L38,10 A20,20 0 1,0 38,30 Z" fill="#ffd700" />
        : <circle cx="20" cy="20" r="18" fill="#ffd700" />
      }
      <circle cx="25" cy="14" r="2.5" fill="#1a0035" />
    </svg>
  );
}

// Per-question, shuffled option config built once at game start
interface QuestionConfig {
  question: string;
  shuffledOptions: { text: string; isCorrect: boolean }[];
  positions: [number, number][];
}

function buildQuestionConfigs(): QuestionConfig[] {
  return PACMAN_QUESTIONS.map((q, qIdx) => {
    const options = q.options.map((text, i) => ({ text, isCorrect: i === q.correct }));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return {
      question: q.question,
      shuffledOptions: options,
      positions: PACMAN_DOT_POSITIONS[qIdx % PACMAN_DOT_POSITIONS.length],
    };
  });
}

export function PacmanGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const saved = useMemo(() => loadGameState<{
    removedDots: string[]; pos: { r: number; c: number }; score: number; currentQIdx: number;
  }>(LEVEL), []);

  // Question configs are randomised per-game; not saved (re-randomise on reload)
  const [questionConfigs] = useState(buildQuestionConfigs);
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
    if (paused) return;
    const t = setInterval(() => setMouthOpen((o) => !o), 180);
    return () => clearInterval(t);
  }, [paused]);

  useEffect(() => {
    saveGameState(LEVEL, { removedDots: [...removedDots], pos, score, currentQIdx });
  }, [removedDots, pos, score, currentQIdx]);

  const currentConfig = questionConfigs[currentQIdx];

  const movePlayer = useCallback((dr: number, dc: number, dir: Dir) => {
    if (paused) return;
    setDirection(dir);
    setPos((prev) => {
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return prev;
      if (MAZE_BASE[nr][nc] === 1) return prev;

      const config = questionConfigs[currentQIdx];
      const dotIdx = config.positions.findIndex(
        ([dr2, dc2]) => dr2 === nr && dc2 === nc
      );

      if (dotIdx >= 0 && !removedDots.has(`${nr}-${nc}-${currentQIdx}`)) {
        const dotOption = config.shuffledOptions[dotIdx];
        setRemovedDots((rd) => new Set([...rd, `${nr}-${nc}-${currentQIdx}`]));

        if (dotOption.isCorrect) {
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
  }, [currentQIdx, removedDots, score, onScore, questionConfigs, paused]);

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

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Pacman Labirint" score={score} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-3 overflow-auto">
        {/* Question panel */}
        {currentConfig && (
          <motion.div
            key={currentQIdx}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg bg-card/90 border-2 border-primary/50 rounded-2xl p-4 shadow-lg"
          >
            <p className="text-xs text-primary font-black uppercase tracking-wider mb-2">
              Pitanje {currentQIdx + 1}/{PACMAN_QUESTIONS.length}
            </p>
            <p className="text-lg font-display font-black text-white text-center mb-3">{currentConfig.question}</p>
            {/* 4 colored option legend */}
            <div className="grid grid-cols-2 gap-2">
              {currentConfig.shuffledOptions.map((opt, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-xl p-2 border"
                  style={{
                    borderColor: DOT_OPTION_COLORS[i] + "66",
                    background: DOT_OPTION_COLORS[i] + "18",
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: DOT_OPTION_COLORS[i],
                      boxShadow: `0 0 8px ${DOT_OPTION_COLORS[i]}`,
                    }}
                  />
                  <span className="font-black text-sm text-white">{opt.text}</span>
                </div>
              ))}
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
              const config = questionConfigs[currentQIdx];
              const dotIdx = config?.positions.findIndex(([dr, dc]) => dr === r && dc === c) ?? -1;
              const dotVisible = dotIdx >= 0 && !removedDots.has(`${r}-${c}-${currentQIdx}`);
              const dotColor = dotVisible ? DOT_OPTION_COLORS[dotIdx] : null;

              return (
                <div
                  key={`${r}-${c}`}
                  className="absolute"
                  style={{ left: c * CELL_SIZE, top: r * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE }}
                >
                  {cell === 1 && <div className="w-full h-full bg-indigo-900 border border-indigo-700/70" />}
                  {dotVisible && dotColor && (
                    <div className="w-full h-full flex items-center justify-center">
                      <motion.div
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-5 h-5 rounded-full"
                        style={{
                          backgroundColor: dotColor,
                          boxShadow: `0 0 10px ${dotColor}, 0 0 20px ${dotColor}66`,
                        }}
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
        <p className="text-xs text-muted-foreground font-bold">Koristi strelice ili gumbe · Skupi točnu kuglicu</p>
      </div>
    </div>
  );
}
