export const usePlayerStore = () => {
  const getPlayerId = () => localStorage.getItem("playerId");
  const setPlayerId = (id: string) => localStorage.setItem("playerId", id);
  
  const getPlayerNickname = () => localStorage.getItem("playerNickname");
  const setPlayerNickname = (nickname: string) => localStorage.setItem("playerNickname", nickname);
  
  const clearPlayer = () => {
    localStorage.removeItem("playerId");
    localStorage.removeItem("playerNickname");
  };

  return {
    playerId: getPlayerId(),
    nickname: getPlayerNickname(),
    setPlayerId,
    setPlayerNickname,
    clearPlayer
  };
};