import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Trophy, Zap } from "lucide-react";

interface CelebrationProps {
  show: boolean;
  message?: string;
  points?: number;
  onDone?: () => void;
}

export function Celebration({ show, message = "Bravo!", points = 10, onDone }: CelebrationProps) {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string; size: number }[]>([]);

  useEffect(() => {
    if (show) {
      const colors = ["#00e5ff", "#ff1493", "#ffd700", "#7fff00", "#ff6600", "#bf5fff"];
      const newParticles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 12 + 6,
      }));
      setParticles(newParticles);

      const t = setTimeout(() => {
        setParticles([]);
        onDone?.();
      }, 2000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [show, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: "50vw", y: "50vh", opacity: 1, scale: 0 }}
              animate={{
                x: `${p.x}vw`,
                y: `${p.y}vh`,
                opacity: 0,
                scale: 1,
                rotate: Math.random() * 360,
              }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute rounded-full"
              style={{ width: p.size, height: p.size, backgroundColor: p.color }}
            />
          ))}

          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.6 }}
            className="flex flex-col items-center gap-2 bg-card/95 border-2 border-primary rounded-2xl px-10 py-8 shadow-2xl shadow-primary/30"
          >
            <motion.div
              animate={{ rotate: [0, -15, 15, -10, 10, 0] }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Star className="w-16 h-16 text-yellow-400 fill-yellow-400" />
            </motion.div>
            <p className="text-3xl font-display font-black text-white">{message}</p>
            {points > 0 && (
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2 text-2xl font-black text-primary"
              >
                <Zap className="w-6 h-6" />
                +{points} bodova
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function WrongAnimation({ show, onDone }: { show: boolean; onDone?: () => void }) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(() => onDone?.(), 1200);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [show, onDone]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0, x: 0 }}
            animate={{ scale: 1, x: [0, -15, 15, -10, 10, 0] }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="bg-destructive/20 border-2 border-destructive rounded-2xl px-10 py-8 text-center"
          >
            <p className="text-3xl font-display font-black text-destructive">Netocno!</p>
            <p className="text-xl font-bold text-destructive/80 mt-1">-5 bodova</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function LevelCompleteOverlay({ show, score, onContinue }: { show: boolean; score: number; onContinue: () => void }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.5, y: 50 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="bg-card border-2 border-primary rounded-3xl p-10 text-center max-w-sm mx-4 shadow-2xl shadow-primary/20"
          >
            <motion.div animate={{ rotate: [0, -10, 10, -5, 5, 0] }} transition={{ duration: 0.8, delay: 0.3 }}>
              <Trophy className="w-20 h-20 text-yellow-400 fill-yellow-400 mx-auto mb-4" />
            </motion.div>
            <h2 className="text-3xl font-display font-black text-white mb-2">Razina Zavrsena!</h2>
            <p className="text-5xl font-black text-primary mb-6">{score > 0 ? "+" : ""}{score} bod.</p>
            <button
              onClick={onContinue}
              className="w-full bg-primary text-primary-foreground font-black text-xl py-4 rounded-2xl hover:opacity-90 transition-opacity"
            >
              Nastavi
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
