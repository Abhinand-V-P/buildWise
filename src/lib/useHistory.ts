import { useCallback, useEffect, useState } from 'react';
import type { SavedEstimate } from './types';
import { clearHistory, deleteFromHistory, loadHistory, saveToHistory } from './estimator';

export function useHistory() {
  const [history, setHistory] = useState<SavedEstimate[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const save = useCallback((est: SavedEstimate) => {
    saveToHistory(est);
    setHistory(loadHistory());
  }, []);

  const remove = useCallback((id: string) => {
    deleteFromHistory(id);
    setHistory(loadHistory());
  }, []);

  const clear = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  return { history, save, remove, clear };
}
