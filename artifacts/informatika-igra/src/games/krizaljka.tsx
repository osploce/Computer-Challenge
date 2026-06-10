import { useState, useRef, useMemo, useEffect } from "react";
import { Celebration, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { CheckCircle } from "lucide-react";
import { CROSSWORD_DATA } from "@/data/game-content";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
}

const WORDS = CROSSWORD_DATA.words;
const ROWS = 9;
const COLS = 10;

// Build cell → word index mapping
function buildCellMap() {
  const map = new Map<string, number[]>();
  WORDS.forEach((w, wi) => {
    Array.from(w.word).forEach((_, i) => {
      const r = w.direction === "down" ? w.row + i : w.row;
      const c = w.direction === "across" ? w.col + i : w.col;
      const k = `${r}-${c}`;
      map.set(k, [...(map.get(k) ?? []), wi]);
    });
  });
  return map;
}

// Build grid metadata: which cells are active letters vs blocked
function buildCellMeta() {
  const cells = new Map<string, { number?: number }>();
  WORDS.forEach((w) => {
    Array.from(w.word).forEach((_, i) => {
      const r = w.direction === "down" ? w.row + i : w.row;
      const c = w.direction === "across" ? w.col + i : w.col;
      const k = `${r}-${c}`;
      if (i === 0) cells.set(k, { number: w.number });
      else if (!cells.has(k)) cells.set(k, {});
    });
  });
  return cells;
}

const CELL_MAP = buildCellMap();
const CELL_META = buildCellMeta();

const LEVEL = "krizaljka";

export function KrizaljkaGame({ onScore }: Props) {
  const saved = useMemo(() => loadGameState<{ inputs: Record<string, string>; solved: number[]; score: number }>(LEVEL), []);

  const [inputs, setInputs] = useState<Record<string, string>>(saved?.inputs ?? {});
  const [solved, setSolved] = useState<Set<number>>(new Set(saved?.solved ?? []));
  const [score, setScore] = useState(saved?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [activeCell, setActiveCell] = useState<[number, number] | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Persist state on every change
  useEffect(() => {
    saveGameState(LEVEL, { inputs, solved: [...solved], score });
  }, [inputs, solved, score]);

  const focusNextInWord = (wordIdx: number, r: number, c: number) => {
    const w = WORDS[wordIdx];
    const cells = Array.from(w.word).map((_, i) => ({
      r: w.direction === "down" ? w.row + i : w.row,
      c: w.direction === "across" ? w.col + i : w.col,
    }));
    const idx = cells.findIndex((cl) => cl.r === r && cl.c === c);
    if (idx >= 0 && idx + 1 < cells.length) {
      const next = cells[idx + 1];
      inputRefs.current[`${next.r}-${next.c}`]?.focus();
      setActiveCell([next.r, next.c]);
    }
  };

  const focusPrevInWord = (wordIdx: number, r: number, c: number) => {
    const w = WORDS[wordIdx];
    const cells = Array.from(w.word).map((_, i) => ({
      r: w.direction === "down" ? w.row + i : w.row,
      c: w.direction === "across" ? w.col + i : w.col,
    }));
    const idx = cells.findIndex((cl) => cl.r === r && cl.c === c);
    if (idx > 0) {
      const prev = cells[idx - 1];
      inputRefs.current[`${prev.r}-${prev.c}`]?.focus();
      setActiveCell([prev.r, prev.c]);
    }
  };

  const checkWord = (wi: number, newInputs: Record<string, string>) => {
    const w = WORDS[wi];
    return Array.from(w.word).every((ch, i) => {
      const r = w.direction === "down" ? w.row + i : w.row;
      const c = w.direction === "across" ? w.col + i : w.col;
      return (newInputs[`${r}-${c}`] ?? "") === ch;
    });
  };

  const handleInput = (r: number, c: number, val: string) => {
    const letter = val.toUpperCase().replace(/[^A-ZŠĐČĆŽ]/g, "").slice(-1);
    const cellKey = `${r}-${c}`;
    const newInputs = { ...inputs, [cellKey]: letter };
    setInputs(newInputs);

    if (letter) focusNextInWord(activeWordIdx, r, c);

    const newSolved = new Set(solved);
    let pts = 0;
    WORDS.forEach((_, wi) => {
      if (solved.has(wi)) return;
      if (checkWord(wi, newInputs)) {
        newSolved.add(wi);
        pts += 10;
        setShowCelebration(true);
      }
    });

    if (pts > 0) {
      setSolved(newSolved);
      setScore((s) => s + pts);
      if (newSolved.size === WORDS.length) {
        setTimeout(() => {
          clearGameState(LEVEL);
          setShowComplete(true);
          onScore(score + pts, true);
        }, 1500);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, r: number, c: number) => {
    if (e.key === "Backspace" && !inputs[`${r}-${c}`]) {
      focusPrevInWord(activeWordIdx, r, c);
    }
  };

  const handleCellFocus = (r: number, c: number) => {
    setActiveCell([r, c]);
    const wordsAtCell = CELL_MAP.get(`${r}-${c}`) ?? [];
    if (wordsAtCell.length > 0 && !wordsAtCell.includes(activeWordIdx)) {
      setActiveWordIdx(wordsAtCell[0]);
    } else if (wordsAtCell.length > 1 && wordsAtCell.includes(activeWordIdx)) {
      // keep current word
    } else if (wordsAtCell.length > 0) {
      setActiveWordIdx(wordsAtCell[0]);
    }
  };

  const handleCellClick = (r: number, c: number) => {
    const wordsAtCell = CELL_MAP.get(`${r}-${c}`) ?? [];
    if (wordsAtCell.length === 0) return;
    if (wordsAtCell.length > 1) {
      // Toggle between words
      const idx = wordsAtCell.indexOf(activeWordIdx);
      setActiveWordIdx(wordsAtCell[(idx + 1) % wordsAtCell.length]);
    } else {
      setActiveWordIdx(wordsAtCell[0]);
    }
    setActiveCell([r, c]);
    inputRefs.current[`${r}-${c}`]?.focus();
  };

  const handleHint = () => {
    setScore((s) => Math.max(0, s - 5));
    // Reveal first empty cell of first unsolved word
    for (let wi = 0; wi < WORDS.length; wi++) {
      if (solved.has(wi)) continue;
      const w = WORDS[wi];
      const chars = Array.from(w.word);
      for (let i = 0; i < chars.length; i++) {
        const r = w.direction === "down" ? w.row + i : w.row;
        const c = w.direction === "across" ? w.col + i : w.col;
        const key = `${r}-${c}`;
        if (!inputs[key]) {
          const newInputs = { ...inputs, [key]: chars[i] };
          setInputs(newInputs);
          setActiveWordIdx(wi);
          setActiveCell([r, c]);
          // Check if word now solved
          if (checkWord(wi, newInputs)) {
            const newSolved = new Set([...solved, wi]);
            setSolved(newSolved);
            setScore((s) => s + 10);
            setShowCelebration(true);
          }
          return;
        }
      }
    }
  };

  // Active word cells
  const activeWordCells = useMemo(() => {
    const w = WORDS[activeWordIdx];
    return new Set(
      Array.from(w.word).map((_, i) => {
        const r = w.direction === "down" ? w.row + i : w.row;
        const c = w.direction === "across" ? w.col + i : w.col;
        return `${r}-${c}`;
      })
    );
  }, [activeWordIdx]);

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Križaljka" score={score} onHint={handleHint} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 max-w-3xl mx-auto w-full overflow-auto">
        {/* Grid */}
        <div>
          <div
            className="inline-grid gap-1"
            style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: ROWS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                const key = `${r}-${c}`;
                const meta = CELL_META.get(key);
                if (!meta) {
                  return <div key={key} className="w-10 h-10" />;
                }

                const wordIdxHere = (CELL_MAP.get(key) ?? [])[0] ?? -1;
                const isSolved = wordIdxHere >= 0 && solved.has(wordIdxHere);
                const isActiveWord = activeWordCells.has(key);
                const isActiveCell = activeCell?.[0] === r && activeCell?.[1] === c;

                return (
                  <div key={key} className="relative" onClick={() => handleCellClick(r, c)}>
                    {meta.number && (
                      <span className="absolute top-0.5 left-0.5 text-[9px] font-black text-primary z-10 leading-none pointer-events-none">
                        {meta.number}
                      </span>
                    )}
                    <input
                      ref={(el) => { inputRefs.current[key] = el; }}
                      maxLength={2}
                      value={inputs[key] ?? ""}
                      onChange={(e) => handleInput(r, c, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, r, c)}
                      onFocus={() => handleCellFocus(r, c)}
                      readOnly={isSolved}
                      className={`w-10 h-10 text-center text-base font-black uppercase focus:outline-none rounded cursor-pointer transition-all border-2 ${
                        isSolved
                          ? "bg-green-500/30 border-green-500 text-green-300 cursor-default"
                          : isActiveCell
                          ? "bg-primary/40 border-primary text-white shadow-[0_0_10px_hsl(var(--primary)/0.6)]"
                          : isActiveWord
                          ? "bg-primary/15 border-primary/70 text-white"
                          : "bg-slate-700 border-slate-500 text-white hover:border-primary/60"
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
                <button
                  key={wi}
                  className={`text-base mb-2 flex items-start gap-2 p-2 rounded-lg w-full text-left transition-colors ${
                    solved.has(wi) ? "text-green-400" : wi === activeWordIdx ? "bg-primary/10 text-white" : "text-foreground/80 hover:bg-muted/30"
                  }`}
                  onClick={() => {
                    setActiveWordIdx(wi);
                    const r = w.row;
                    const c = w.col;
                    setActiveCell([r, c]);
                    inputRefs.current[`${r}-${c}`]?.focus();
                  }}
                >
                  {solved.has(wi) && <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-400" />}
                  <span><strong className="text-primary">{w.number}.</strong> {w.clue}</span>
                </button>
              );
            })}
          </div>
          <div>
            <p className="text-sm font-black text-primary uppercase tracking-wider mb-3">Okomito ↓</p>
            {WORDS.filter((w) => w.direction === "down").map((w) => {
              const wi = WORDS.indexOf(w);
              return (
                <button
                  key={wi}
                  className={`text-base mb-2 flex items-start gap-2 p-2 rounded-lg w-full text-left transition-colors ${
                    solved.has(wi) ? "text-green-400" : wi === activeWordIdx ? "bg-primary/10 text-white" : "text-foreground/80 hover:bg-muted/30"
                  }`}
                  onClick={() => {
                    setActiveWordIdx(wi);
                    const r = w.row;
                    const c = w.col;
                    setActiveCell([r, c]);
                    inputRefs.current[`${r}-${c}`]?.focus();
                  }}
                >
                  {solved.has(wi) && <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-400" />}
                  <span><strong className="text-primary">{w.number}.</strong> {w.clue}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
