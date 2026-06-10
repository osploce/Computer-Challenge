import { useParams, useLocation } from "wouter";
import { usePlayerStore } from "@/hooks/use-player";
import { useSubmitScore } from "@workspace/api-client-react";
import { KvizGame } from "@/games/kviz";
import { MemoryGame } from "@/games/memory";
import { VjesalaGame } from "@/games/vjesala";
import { RazvrstavanjGame } from "@/games/razvrstavanje";
import { KrizaljkaGame } from "@/games/krizaljka";
import { UtrkaGame } from "@/games/utrka";
import { OsmosmjerkaGame } from "@/games/osmosmjerka";
import { PacmanGame } from "@/games/pacman";
import { MilionarGame } from "@/games/milionar";
import { EscapeRoomGame } from "@/games/escape-room";

export default function Game() {
  const { level } = useParams<{ level: string }>();
  const [, setLocation] = useLocation();
  const { playerId } = usePlayerStore();
  const submitScore = useSubmitScore();

  const handleScore = (points: number, completed: boolean) => {
    if (!playerId) return;
    submitScore.mutate(
      { playerId, data: { level: level ?? "", points, completed } },
      { onSuccess: () => {} }
    );
  };

  const handleScoreAndReturn = (points: number, completed: boolean) => {
    handleScore(points, completed);
    setTimeout(() => setLocation("/lobby"), 3000);
  };

  if (!playerId) {
    setLocation("/");
    return null;
  }

  const gameProps = { onScore: handleScoreAndReturn };

  const renderGame = () => {
    switch (level) {
      case "kviz": return <KvizGame {...gameProps} />;
      case "memory": return <MemoryGame {...gameProps} />;
      case "vjesala": return <VjesalaGame {...gameProps} />;
      case "razvrstavanje": return <RazvrstavanjGame {...gameProps} />;
      case "krizaljka": return <KrizaljkaGame {...gameProps} />;
      case "utrka": return <UtrkaGame {...gameProps} />;
      case "osmosmjerka": return <OsmosmjerkaGame {...gameProps} />;
      case "pacman": return <PacmanGame {...gameProps} />;
      case "milionar": return <MilionarGame {...gameProps} />;
      case "escape_room": return <EscapeRoomGame {...gameProps} />;
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-muted-foreground text-xl font-bold mb-4">Razina nije pronađena: {level}</p>
              <button onClick={() => setLocation("/lobby")} className="bg-primary text-primary-foreground font-black px-6 py-3 rounded-xl">
                Natrag na razine
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {renderGame()}
    </div>
  );
}
