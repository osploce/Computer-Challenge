import { useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MEMORY_PAIRS } from "@/data/game-content";
import { Celebration, WrongAnimation, LevelCompleteOverlay } from "@/components/celebration";
import { GameHeader } from "@/components/game-header";
import { loadGameState, saveGameState, clearGameState } from "@/hooks/use-game-state";

interface Props {
  onScore: (points: number, completed: boolean) => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  elapsed?: number;
}

interface Card {
  id: string;
  pairId: string;
  text: string;
  type: "term" | "definition";
  flipped: boolean;
  matched: boolean;
}

const LEVEL = "memory";
const PREVIEW_DURATION = 5000;

export function MemoryGame({ onScore, paused, onPauseToggle, elapsed }: Props) {
  const [score, setScore] = useState(() => loadGameState<{ score: number }>(LEVEL)?.score ?? 0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  // Preview: show all cards face-up for 5 seconds at game start
  const [previewing, setPreviewing] = useState(true);
  const [previewCountdown, setPreviewCountdown] = useState(Math.ceil(PREVIEW_DURATION / 1000));
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const buildCards = useCallback((): Card[] => {
    const saved = loadGameState<{ cards: Card[] }>(LEVEL);
    if (saved?.cards) return saved.cards.map((c) => ({ ...c, flipped: c.matched }));
    const all: Card[] = [];
    MEMORY_PAIRS.forEach((p) => {
      all.push({ id: `${p.id}-term`, pairId: p.id, text: p.term, type: "term", flipped: false, matched: false });
      all.push({ id: `${p.id}-def`, pairId: p.id, text: p.definition, type: "definition", flipped: false, matched: false });
    });
    return all.sort(() => Math.random() - 0.5);
  }, []);

  const [cards, setCards] = useState<Card[]>(buildCards);

  // 5-second preview on first mount
  useEffect(() => {
    const savedCards = loadGameState<{ cards: Card[] }>(LEVEL)?.cards;
    // Only preview if this is a fresh game (no saved state or first open)
    if (savedCards) { setPreviewing(false); return; }

    previewIntervalRef.current = setInterval(() => {
      setPreviewCountdown((c) => c - 1);
    }, 1000);

    previewTimerRef.current = setTimeout(() => {
      setPreviewing(false);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    }, PREVIEW_DURATION);

    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveGameState(LEVEL, { cards, score });
  }, [cards, score]);

  const handleFlip = (id: string) => {
    if (locked || previewing || paused) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched || selected.includes(id)) return;
    if (selected.length >= 2) return;

    const newSelected = [...selected, id];
    setCards((cs) => cs.map((c) => c.id === id ? { ...c, flipped: true } : c));
    setSelected(newSelected);

    if (newSelected.length === 2) {
      setLocked(true);
      const [a, b] = newSelected.map((s) => cards.find((c) => c.id === s)!);
      setTimeout(() => {
        if (a.pairId === b.pairId && a.type !== b.type) {
          const updatedCards = cards.map((c) => newSelected.includes(c.id) ? { ...c, matched: true } : c);
          setCards(updatedCards);
          setScore((s) => s + 10);
          setShowCelebration(true);
          const allMatched = updatedCards.every((c) => c.matched);
          if (allMatched) {
            setTimeout(() => {
              clearGameState(LEVEL);
              setShowComplete(true);
              onScore(score + 10, true);
            }, 1500);
          }
        } else {
          setCards((cs) => cs.map((c) => newSelected.includes(c.id) ? { ...c, flipped: false } : c));
          setScore((s) => Math.max(0, s - 5));
          setShowWrong(true);
        }
        setSelected([]);
        setLocked(false);
      }, 900);
    }
  };

  const matchedCount = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="flex flex-col h-full">
      <GameHeader title="Memory" score={score} paused={paused} onPauseToggle={onPauseToggle} elapsed={elapsed} />
      <Celebration show={showCelebration} message="Točno!" points={10} onDone={() => setShowCelebration(false)} />
      <WrongAnimation show={showWrong} onDone={() => setShowWrong(false)} />
      <LevelCompleteOverlay show={showComplete} score={score} onContinue={() => setShowComplete(false)} />

      <div className="p-4 flex flex-col gap-4 max-w-xl mx-auto w-full flex-1">
        <div className="text-center text-base font-black text-muted-foreground">
          {previewing ? (
            <span className="text-accent animate-pulse">
              📖 Zapamti kartice! Nestaju za <span className="text-white font-black">{previewCountdown}s</span>
            </span>
          ) : (
            <>Pronađeni parovi: <span className="text-primary">{matchedCount}/{MEMORY_PAIRS.length}</span></>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {cards.map((card) => {
            const isVisible = previewing || card.flipped || card.matched;
            return (
              <motion.div
                key={card.id}
                className="relative cursor-pointer"
                style={{ perspective: 600 }}
                onClick={() => handleFlip(card.id)}
                whileHover={{ scale: isVisible && !previewing ? 1 : 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  animate={{ rotateY: isVisible ? 0 : 180 }}
                  transition={{ duration: 0.35 }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative w-full"
                >
                  {/* Front */}
                  <div
                    className={`rounded-xl p-2 aspect-square flex items-center justify-center text-sm font-black text-center leading-tight border-2 ${
                      card.matched
                        ? "border-green-400 bg-green-500/25 text-green-300"
                        : previewing
                        ? "border-accent/60 bg-accent/20 text-white"
                        : "border-primary/60 bg-primary/15 text-white"
                    }`}
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    {card.text}
                  </div>
                  {/* Back */}
                  <div
                    className="absolute inset-0 rounded-xl aspect-square flex items-center justify-center border-2 border-muted/50 bg-card"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  >
                    <span className="text-3xl font-black text-muted-foreground/40">?</span>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
