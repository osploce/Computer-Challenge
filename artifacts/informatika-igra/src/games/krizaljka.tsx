import { useState } from "react";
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
  { word: "MIS", clue: "Ulazni uređaj za pomicanje pokazivača", row: 2, col: 1, direction: "across", number: 1 },
  { word: "MONITOR", clue: "Zaslon koji prikazuje sliku", row: 0, col: 3, direction: "down", number: 2 },
  { word: "RAM", clue: "Radna memorija računala", row: 4, col: 3, direction: "across", number: 3 },
  { word: "CPU", clue: "Procesor - mozak računala", row: 1, col: 6, direction: "down", number: 4 },
  { word: "USB", clue: "Vrsta priključka za uređaje", row: 6, col: 0, direction: "across", number: 5 },
];

type CellState = "empty" | "blocked" | "letter";

interface Cell {
  state: CellState;
  letter: string;
  input: string;
  number?: number;
  wordIds: number[];
}

function buildGrid() {
  const ROWS = 8, COLS = 10;
  const grid: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({
      state: "blocked" as CellState, letter: "", input: "", wordIds: [],
    }))
  );

  WORDS.forEach((w, wi) => {
    for (let i = 0; i < w.word.length; i++) {
      const r = w.direction === "down" ? w.row + i : w.row;
      const c = w.direction === "across" ? w.col + i : w.col;
      if (r < ROWS && c < COLS) {
        grid[r][c] = { ...grid[r][c], state: "letter", letter: w.word[i], wordIds: [...grid[r][c].wordIds, wi] };
        if (i === 0) grid[r][c].number = w.number;
      }
    }
  });

  return grid;
}

export function KrizaljkaGame({ onScore }: Props) {
  const [grid, setGrid] = useState(buildGrid);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hintUsed, setHintUsed] = useState(false);

  const handleInput = (r: number, c: number, val: string) => {
    const letter = val.toUpperCase().slice(-1);
    const newGrid = grid.map((row, ri) =>
      row.map((cell, ci) => ri === r && ci === c ? { ...cell, input: letter } : cell)
    );
    setGrid(newGrid);

    // Check each word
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
      setTimeout(() => { setShowComplete(true); onScore(score + 10, true); }, 2000);
    }
  };

  const handleHint = () => {
    if (hintUsed) return;
    setHintUsed(true);
    setScore((s) => Math.max(0, s - 5));
    // Fill one letter of first unsolved word
    const unsolved = WORDS.findIndex((_, wi) => !solved.has(wi));
    if (unsolved >= 0) {
      const w = WORDS[unsolved];
      const r = w.row, c = w.col;
      const newGrid = grid.map((row, ri) =>
        row.map((cell, ci) => ri === r && ci === c ? { ...cell, input: w.word[0] } : cell)
      );
      setGrid(newGrid);
    }
  };

  const ROWS = grid.length, COLS = grid[0]?.length ?? 0;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Krizaljka" score={score} onHint={handleHint} hintUsed={hintUsed} />
      <Celebration show={showCelebration} message="Rijec!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 max-w-3xl mx-auto w-full">
        {/* Grid */}
        <div className="flex flex-col items-center">
          <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isSolved = cell.wordIds.some((wi) => solved.has(wi));
                if (cell.state === "blocked") {
                  return <div key={`${r}-${c}`} className="w-9 h-9 bg-card/30" />;
                }
                return (
                  <div key={`${r}-${c}`} className="relative">
                    {cell.number && (
                      <span className="absolute top-0.5 left-0.5 text-[8px] font-black text-primary/80 z-10 leading-none">
                        {cell.number}
                      </span>
                    )}
                    <input
                      maxLength={1}
                      value={cell.input}
                      onChange={(e) => handleInput(r, c, e.target.value)}
                      onClick={() => setSelected([r, c])}
                      className={`w-9 h-9 text-center text-sm font-black uppercase border transition-colors focus:outline-none ${
                        isSolved
                          ? "bg-green-500/20 border-green-500/50 text-green-400"
                          : selected?.[0] === r && selected?.[1] === c
                          ? "bg-primary/20 border-primary text-white"
                          : "bg-card border-border/60 text-white hover:border-primary/50"
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clues */}
        <div className="flex-1 space-y-3">
          <div>
            <p className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2">Vodoravno</p>
            {WORDS.filter((w) => w.direction === "across").map((w, i) => (
              <div key={i} className={`text-sm mb-1.5 flex items-start gap-2 ${solved.has(WORDS.indexOf(w)) ? "text-green-400" : "text-foreground/80"}`}>
                {solved.has(WORDS.indexOf(w)) && <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />}
                <span><strong>{w.number}.</strong> {w.clue}</span>
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2">Okomito</p>
            {WORDS.filter((w) => w.direction === "down").map((w, i) => (
              <div key={i} className={`text-sm mb-1.5 flex items-start gap-2 ${solved.has(WORDS.indexOf(w)) ? "text-green-400" : "text-foreground/80"}`}>
                {solved.has(WORDS.indexOf(w)) && <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />}
                <span><strong>{w.number}.</strong> {w.clue}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
