import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { WORD_SEARCH_WORDS } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle } from "lucide-react";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

const GRID_SIZE = 12;

function buildGrid(words: string[]) {
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => "")
  );
  const placed: { word: string; cells: [number, number][] }[] = [];
  const LETTERS = "ABCDEFGHIJKLMNOPRSTUVZ";
  const directions = [
    [0, 1], [1, 0], [1, 1], [-1, 1],
    [0, -1], [-1, 0], [-1, -1], [1, -1],
  ];

  for (const word of words) {
    let placed_ = false;
    for (let attempts = 0; attempts < 150 && !placed_; attempts++) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const [dr, dc] = dir;
      const len = Array.from(word).length;
      const maxR = dr === 1 ? GRID_SIZE - len : dr === -1 ? len - 1 : GRID_SIZE - 1;
      const maxC = dc === 1 ? GRID_SIZE - len : dc === -1 ? len - 1 : GRID_SIZE - 1;
      if (maxR < 0 || maxC < 0) continue;
      const startR = Math.floor(Math.random() * (maxR + 1));
      const startC = Math.floor(Math.random() * (maxC + 1));

      const chars = Array.from(word);
      const cells: [number, number][] = [];
      let fits = true;
      for (let i = 0; i < chars.length; i++) {
        const r = startR + dr * i;
        const c = startC + dc * i;
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) { fits = false; break; }
        if (grid[r][c] !== "" && grid[r][c] !== chars[i]) { fits = false; break; }
        cells.push([r, c]);
      }
      if (fits) {
        const chars2 = Array.from(word);
        cells.forEach(([r, c], i) => { grid[r][c] = chars2[i]; });
        placed.push({ word, cells });
        placed_ = true;
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++)
    for (let c = 0; c < GRID_SIZE; c++)
      if (grid[r][c] === "") grid[r][c] = LETTERS[Math.floor(Math.random() * LETTERS.length)];

  return { grid, placed };
}

const LEVEL = "osmosmjerka";

export function OsmosmjerkaGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const words = WORD_SEARCH_WORDS.map((w) => w.word);
  const [{ grid, placed }] = useState(() => {
    const saved = loadGameState<{ grid: string[][]; placed: { word: string; cells: [number, number][] }[] }>(LEVEL);
    return saved?.grid ? { grid: saved.grid, placed: saved.placed } : buildGrid(words);
  });
  const [selecting, setSelecting] = useState<[number, number][]>([]);
  const [found, setFound] = useState<Set<string>>(() => {
    const saved = loadGameState<{ found: string[] }>(LEVEL);
    return new Set(saved?.found ?? []);
  });
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [hints, setHints] = useState<Set<string>>(new Set());

  useEffect(() => {
    saveGameState(LEVEL, { grid, placed, found: [...found], score });
  }, [found, score, grid, placed]);

  const foundCells = new Set<string>();
  placed.forEach(({ word, cells }) => {
    if (found.has(word)) cells.forEach(([r, c]) => foundCells.add(`${r},${c}`));
  });

  const hintCells = new Set<string>();
  hints.forEach((hw) => {
    const hintPlaced = placed.find((p) => p.word === hw);
    if (hintPlaced) hintPlaced.cells.forEach(([r, c]) => hintCells.add(`${r},${c}`));
  });

  const isSelecting = (r: number, c: number) => selecting.some(([sr, sc]) => sr === r && sc === c);

  const handleCellDown = (r: number, c: number) => setSelecting([[r, c]]);
  const handleCellEnter = (r: number, c: number) => {
    if (selecting.length === 0) return;
    setSelecting((prev) => {
      const first = prev[0];
      if (first[0] === r && first[1] === c) return [[r, c]];
      const dr = Math.sign(r - first[0]);
      const dc = Math.sign(c - first[1]);
      const cells: [number, number][] = [];
      let cr = first[0], cc = first[1];
      const maxSteps = GRID_SIZE * 2;
      let steps = 0;
      while ((cr !== r || cc !== c) && steps < maxSteps) {
        cells.push([cr, cc]);
        cr += dr; cc += dc;
        steps++;
      }
      cells.push([r, c]);
      return cells;
    });
  };

  const handleMouseUp = useCallback(() => {
    if (selecting.length < 2) { setSelecting([]); return; }
    const selected = selecting.map(([r, c]) => grid[r][c]).join("");
    const reversed = Array.from(selected).reverse().join("");
    const match = words.find((w) => (w === selected || w === reversed) && !found.has(w));
    if (match) {
      const newFound = new Set([...found, match]);
      setFound(newFound);
      setScore((s) => s + 10);
      setShowCelebration(true);
      if (newFound.size === words.length) {
        setTimeout(() => { clearGameState(LEVEL); setShowComplete(true); onScore(score + 10, true); }, 1500);
      }
    }
    setSelecting([]);
  }, [selecting, grid, words, found, score, onScore]);

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    const unfound = words.find((w) => !found.has(w) && !hints.has(w));
    if (unfound) setHints((h) => new Set([...h, unfound]));
  };

  return (
    <div className="flex flex-col h-full" onMouseUp={handleMouseUp} onTouchEnd={handleMouseUp}>
      <GameHeader title="Osmosmjerka" score={score} onHint={handleHint} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-3xl mx-auto w-full overflow-auto">
        {/* Grid */}
        <div className="flex-1 flex justify-center lg:justify-start">
          <div
            className="inline-grid gap-0.5 select-none"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r},${c}`;
                const isFnd = foundCells.has(key);
                const isSel = isSelecting(r, c);
                const isHint = hintCells.has(key);
                return (
                  <motion.div
                    key={key}
                    onMouseDown={() => handleCellDown(r, c)}
                    onMouseEnter={() => handleCellEnter(r, c)}
                    onTouchStart={() => handleCellDown(r, c)}
                    className={`w-10 h-10 flex items-center justify-center text-base font-black cursor-pointer rounded-md transition-colors ${
                      isFnd ? "bg-green-500/35 text-green-300 border border-green-500/40" :
                      isSel ? "bg-primary/50 text-white border border-primary/60" :
                      isHint ? "bg-accent/30 text-accent border border-accent/40" :
                      "text-muted-foreground hover:bg-muted/50 hover:text-white"
                    }`}
                  >
                    {cell}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Word list */}
        <div className="lg:w-44 flex flex-row flex-wrap lg:flex-col gap-2">
          <p className="w-full text-xs font-black text-muted-foreground uppercase tracking-wider mb-1">Pronađi:</p>
          {WORD_SEARCH_WORDS.map(({ word }) => (
            <div key={word} className={`flex items-center gap-2 text-base font-black transition-all ${found.has(word) ? "line-through text-green-400" : hints.has(word) ? "text-accent" : "text-white/80"}`}>
              {found.has(word) && <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />}
              <span>{word}</span>
            </div>
          ))}
          <p className="w-full text-xs text-muted-foreground font-bold mt-2">{found.size}/{words.length} pronađeno</p>
        </div>
      </div>
    </div>
  );
}
