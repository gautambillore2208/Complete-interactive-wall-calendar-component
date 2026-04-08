export type SavedNote = {
  id: string;
  text: string;
  rangeLabel: string;
  monthKey: string;
  createdAt: string;
};

const STORAGE_KEY = "wall-calendar-notes";

export function getSavedNotes(): SavedNote[] {
  if (typeof window === "undefined") return [];

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveNotes(notes: SavedNote[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}