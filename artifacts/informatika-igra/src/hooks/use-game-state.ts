export function loadGameState<T extends Record<string, unknown>>(levelId: string): T | null {
  try {
    const s = localStorage.getItem(`gs_${levelId}`);
    return s ? (JSON.parse(s) as T) : null;
  } catch {
    return null;
  }
}

export function saveGameState(levelId: string, state: Record<string, unknown>): void {
  try {
    localStorage.setItem(`gs_${levelId}`, JSON.stringify(state));
  } catch {}
}

export function clearGameState(levelId: string): void {
  localStorage.removeItem(`gs_${levelId}`);
}
