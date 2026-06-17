import { useState, useCallback } from 'react';

const STORAGE_KEY = 'favoriteMentors';

function readFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readFavorites);

  const isFavorite = useCallback(
    (mentorId) => favorites.includes(mentorId),
    [favorites]
  );

  const toggleFavorite = useCallback((mentorId) => {
    setFavorites((prev) => {
      const next = prev.includes(mentorId)
        ? prev.filter((id) => id !== mentorId)
        : [...prev, mentorId];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { favorites, isFavorite, toggleFavorite };
}
