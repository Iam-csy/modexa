import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { COMPARE_STORAGE_KEY, MAX_COMPARE_MODELS } from '../config';

const ComparisonContext = createContext(null);

// Reads the saved ids. If the data is missing or broken we just start empty.
function readSavedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(COMPARE_STORAGE_KEY));
    return Array.isArray(saved) ? saved.slice(0, MAX_COMPARE_MODELS) : [];
  } catch {
    return [];
  }
}

export function ComparisonProvider({ children }) {
  const [selectedIds, setSelectedIds] = useState(readSavedIds);

  // Save to localStorage every time the list changes
  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(selectedIds));
    } catch {
      // Storage can be blocked (private mode). The app still works without it.
    }
  }, [selectedIds]);

  const isFull = selectedIds.length >= MAX_COMPARE_MODELS;

  function addModel(id) {
    setSelectedIds((previous) => {
      if (previous.includes(id) || previous.length >= MAX_COMPARE_MODELS) {
        return previous;
      }
      return [...previous, id];
    });
  }

  function removeModel(id) {
    setSelectedIds((previous) => previous.filter((item) => item !== id));
  }

  function clearComparison() {
    setSelectedIds([]);
  }

  function isSelected(id) {
    return selectedIds.includes(id);
  }

  const value = useMemo(
    () => ({ selectedIds, isFull, addModel, removeModel, clearComparison, isSelected }),
    [selectedIds, isFull]
  );

  return <ComparisonContext.Provider value={value}>{children}</ComparisonContext.Provider>;
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used inside ComparisonProvider');
  }
  return context;
}
