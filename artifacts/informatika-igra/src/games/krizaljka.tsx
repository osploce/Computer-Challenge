import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle } from "lucide-react";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

interface CrosswordWord {
  word: string;
  clue: string;
  row: number;
  col: number;
  direction: "across" | "down";
  number: number;
}

const WORDS: CrosswordWord[] = [
  { word: "MIŠ", clue: "Ulazni uređaj za pomicanje pokazivača", row: 2, col: 1, direction: "across", number: 1 },
  { word: "MONITOR", clue: "Zaslon koji prikazuje sliku", row: 0, col: 3, direction: "down", number: 2 },
  { word: "RAM", clue: "Radna memorija računala", row: 4, col: 3, direction: "across", number: 3 },
  { word: "CPU", clue: "Procesor - mozak računala", row: 1, col: 6, direction: "down", number: 4 },
  { word: "USB", clue: "Vrsta priključka za uređaje", row: 6, col: 0, direction: "across", number: 5 },
];

type CellState = "blocked" | "letter";

interface Cell {
  state: CellState;
  letter: string;
  input: string;
  number?: number;
  wordIds: number[];
  cellId: string;
}

const ROWS_COUNT = 8;
const COLS_COUNT = 10;

function buildGrid() {
  const grid: Cell[][] = Array.from({ length: ROWS_COUNT }, (_, r) =>
    Array.from({ length: COLS_COUNT }, (_, c) => ({
      state: "blocked" as CellState, letter: "", input: "", wordIds: [], cellId: `${r}-${c}`,
    }))
  );

  WORDS.forEach((w, wi) => {
    for (let i = 0; i < w.word.length; i++) {
      const r = w.direction === "down" ? w.row + i : w.row;
      const c = w.direction === "across" ? w.col + i : w.col;
      if (r < ROWS_COUNT && c < COLS_COUNT) {
        grid[r][c] = {
          ...grid[r][c],
          state: "letter",
          letter: w.word[i],
          wordIds: [...grid[r][c].wordIds, wi],
          ...(i === 0 ? { number: w.number } : {}),
        };
      }
    }
  });

  return grid;
}

// Build ordered list of letter cells for tab navigation
function buildCellOrder(grid: Cell[][]): [number, number][] {
  const order: [number, number][] = [];
  for (let r = 0; r < ROWS_COUNT; r++)
    for (let c = 0; c < COLS_COUNT; c++)
      if (grid[r][c].state === "letter") order.push([r, c]);
  return order;
}

export function KrizaljkaGame({ onScore }: Props) {
  const [grid, setGrid] = useState(buildGrid);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const cellOrder = useRef(buildCellOrder(buildGrid()));

  const focusNext = (r: number, c: number) => {
    const order = cellOrder.current;
    const idx = order.findIndex(([or, oc]) => or === r && oc === c);
    if (idx >= 0 && idx + 1 < order.length) {
      const [nr, nc] = order[idx + 1];
      setSelected([nr, nc]);
      inputRefs.current[`${nr}-${nc}`]?.focus();
    }
  };

  const handleInput = (r: number, c: number, val: string) => {
    const letter = val.toUpperCase().replace(/[^A-ZŠĐČĆŽ]/g, "").slice(-1);
    const newGrid = grid.map((row, ri) =>
      row.map((cell, ci) => ri === r && ci === c ? { ...cell, input: letter } : cell)
    );
    setGrid(newGrid);

    if (letter) focusNext(r, c);

    const newSolved = new Set(solved);
    WORDS.forEach((w, wi) => {
      const letters = Array.from({ length: w.word.length }, (_, i) => {
        const wr = w.direction === "down" ? w.row + i : w.row;
        const wc = w.direction === "across" ? w.col + i : w.col;
        return wr === r && wc === c ? letter : newGrid[wr]?.[wc]?.input ?? "";
      });
      if (letters.join("") === w.word && !solved.has(wi)) {
        newSolved.add(wi);
        setScore((s) => s + 10);
        setShowCelebration(true);
      }
    });
    setSolved(newSolved);

    if (newSolved.size === WORDS.length) {
      setTimeout(() => { setShowComplete(true); onScore(score + 10, true); }, 1500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, r: number, c: number) => {
    if (e.key === "Backspace") {
      const cell = grid[r][c];
      if (!cell.input) {
        // Go to previous cell
        const order = cellOrder.current;
        const idx = order.findIndex(([or, oc]) => or === r && oc === c);
        if (idx > 0) {
          const [pr, pc] = order[idx - 1];
          setSelected([pr, pc]);
          inputRefs.current[`${pr}-${pc}`]?.focus();
        }
      }
    }
  };

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    const unsolved = WORDS.findIndex((_, wi) => !solved.has(wi));
    if (unsolved >= 0) {
      const w = WORDS[unsolved];
      const r = w.row;
      const c = w.col;
      const newGrid = grid.map((row, ri) =>
        row.map((cell, ci) => ri === r && ci === c ? { ...cell, input: w.word[0] } : cell)
      );
      setGrid(newGrid);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Križaljka" score={score} onHint={handleHint} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 max-w-3xl mx-auto w-full">
        {/* Grid */}
        <div className="flex flex-col items-start">
          <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS_COUNT}, minmax(0, 1fr))` }}>
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isSolved = cell.wordIds.some((wi) => solved.has(wi));
                if (cell.state === "blocked") {
                  return <div key={`${r}-${c}`} className="w-10 h-10 rounded bg-background/20" />;
                }
                const isSelected = selected?.[0] === r && selected?.[1] === c;
                return (
                  <div key={`${r}-${c}`} className="relative">
                    {cell.number && (
                      <span className="absolute top-0.5 left-0.5 text-[9px] font-black text-primary z-10 leading-none">
                        {cell.number}
                      </span>
                    )}
                    <input
                      ref={(el) => { inputRefs.current[`${r}-${c}`] = el; }}
                      maxLength={2}
                      value={cell.input}
                      onChange={(e) => handleInput(r, c, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, r, c)}
                      onFocus={() => setSelected([r, c])}
                      className={`w-10 h-10 text-center text-base font-black uppercase focus:outline-none rounded cursor-pointer transition-all border-2 ${
                        isSolved
                          ? "bg-green-500/30 border-green-400 text-green-300"
                          : isSelected
                          ? "bg-primary/30 border-primary text-white shadow-[0_0_8px_hsl(var(--primary)/0.5)]"
                          : "bg-slate-700 border-slate-500 text-white hover:border-primary/70 hover:bg-slate-600"
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clues */}
        <div className="flex-1 space-y-4">
          <div>
            <p className="text-sm font-black text-primary uppercase tracking-wider mb-3">Vodoravno →</p>
            {WORDS.filter((w) => w.direction === "across").map((w) => {
              const wi = WORDS.indexOf(w);
              return (
                <div
                  key={wi}
                  className={`text-base mb-2 flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                    solved.has(wi) ? "text-green-400" : "text-foreground/80 hover:bg-muted/30"
                  }`}
                  onClick={() => {
                    setSelected([w.row, w.col]);
                    inputRefs.current[`${w.row}-${w.col}`]?.focus();
                  }}
                >
                  {solved.has(wi) && <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-400" />}
                  <span><strong className="text-primary">{w.number}.</strong> {w.clue}</span>
                </div>
              );
            })}
          </div>
          <div>
            <p className="text-sm font-black text-primary uppercase tracking-wider mb-3">Okomito ↓</p>
            {WORDS.filter((w) => w.direction === "down").map((w) => {
              const wi = WORDS.indexOf(w);
              return (
                <div
                  key={wi}
                  className={`text-base mb-2 flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                    solved.has(wi) ? "text-green-400" : "text-foreground/80 hover:bg-muted/30"
                  }`}
                  onClick={() => {
                    setSelected([w.row, w.col]);
                    inputRefs.current[`${w.row}-${w.col}`]?.focus();
                  }}
                >
                  {solved.has(wi) && <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-400" />}
                  <span><strong className="text-primary">{w.number}.</strong> {w.clue}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
