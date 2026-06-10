import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { WORD_SEARCH_WORDS } from "@/data/game-content";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const GRID_SIZE = 12;

function buildGrid(words: string[]) {
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => "")
  );
  const placed: { word: string; cells: [number, number][] }[] = [];
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const directions = [
    [0, 1], [1, 0], [1, 1], [-1, 1],
    [0, -1], [-1, 0], [-1, -1], [1, -1],
  ];

  for (const word of words) {
    let placed_ = false;
    for (let attempts = 0; attempts < 100 && !placed_; attempts++) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const [dr, dc] = dir;
      const maxR = dr === 1 ? GRID_SIZE - word.length : dr === -1 ? word.length - 1 : GRID_SIZE - 1;
      const maxC = dc === 1 ? GRID_SIZE - word.length : dc === -1 ? word.length - 1 : GRID_SIZE - 1;
      const startR = Math.floor(Math.random() * (maxR + 1));
      const startC = Math.floor(Math.random() * (maxC + 1));

      const cells: [number, number][] = [];
      let fits = true;
      for (let i = 0; i < word.length; i++) {
        const r = startR + dr * i;
        const c = startC + dc * i;
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) { fits = false; break; }
        if (grid[r][c] !== "" && grid[r][c] !== word[i]) { fits = false; break; }
        cells.push([r, c]);
      }
      if (fits) {
        cells.forEach(([r, c], i) => { grid[r][c] = word[i]; });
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

export function OsmosmjerkaGame({ onScore }: Props) {
  const words = WORD_SEARCH_WORDS.map((w) => w.word);
  const [{ grid, placed }] = useState(() => buildGrid(words));
  const [selecting, setSelecting] = useState<[number, number][]>([]);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintWord, setHintWord] = useState<string | null>(null);

  const foundCells = new Set<string>();
  placed.forEach(({ word, cells }) => {
    if (found.has(word)) cells.forEach(([r, c]) => foundCells.add(`${r},${c}`));
  });

  const hintCells = new Set<string>();
  if (hintWord) {
    const hintPlaced = placed.find((p) => p.word === hintWord);
    if (hintPlaced) hintPlaced.cells.forEach(([r, c]) => hintCells.add(`${r},${c}`));
  }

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
      while (cr !== r + dr || cc !== c + dc) {
        cells.push([cr, cc]);
        cr += dr; cc += dc;
      }
      return cells;
    });
  };

  const handleMouseUp = useCallback(() => {
    if (selecting.length < 2) { setSelecting([]); return; }
    const selected = selecting.map(([r, c]) => grid[r][c]).join("");
    const reversed = selected.split("").reverse().join("");
    const match = words.find((w) => (w === selected || w === reversed) && !found.has(w));
    if (match) {
      const newFound = new Set([...found, match]);
      setFound(newFound);
      setScore((s) => s + 10);
      setShowCelebration(true);
      if (newFound.size === words.length) {
        setTimeout(() => { setShowComplete(true); onScore(score + 10, true); }, 2000);
      }
    }
    setSelecting([]);
  }, [selecting, grid, words, found, score, onScore]);

  const handleHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    setScore((s) => Math.max(0, s - 5));
    const unfound = words.find((w) => !found.has(w));
    setHintWord(unfound ?? null);
  };

  return (
    <div className="flex flex-col h-full" onMouseUp={handleMouseUp}>
      <GameHeader title="Osmosmjerka" score={score} onHint={handleHint} hintUsed={hintUsed} />
      <Celebration show={showCelebration} message="Pronadeno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-3xl mx-auto w-full">
        {/* Grid */}
        <div className="flex-1">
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
                    className={`w-7 h-7 flex items-center justify-center text-xs font-black cursor-pointer rounded transition-colors ${
                      isFnd ? "bg-green-500/30 text-green-400" :
                      isSel ? "bg-primary/40 text-white" :
                      isHint ? "bg-accent/30 text-accent" :
                      "text-muted-foreground hover:bg-muted/50"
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
        <div className="lg:w-40 flex flex-row flex-wrap lg:flex-col gap-2">
          {WORD_SEARCH_WORDS.map(({ word, hint }) => (
            <div key={word} className={`flex items-center gap-2 text-sm font-bold transition-all ${found.has(word) ? "line-through text-green-400" : "text-muted-foreground"}`}>
              {found.has(word) && <CheckCircle className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />}
              <span>{word}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
