// Finds songs online. This is the only file that talks to the lyrics service
// (LRCLIB), so to change provider later, only this file needs to change.
// API docs: https://lrclib.net/docs.txt
import { Platform } from "react-native";

const API_URL = "https://lrclib.net/api";

export type OnlineSong = {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
};

// The parts of an LRCLIB record that we use.
type LrclibRecord = {
  id: number;
  trackName: string | null;
  artistName: string | null;
  plainLyrics: string | null;
};

// Two songs are the same if the title and artist match.
export function songKey(song: { title: string; artist: string }) {
  return `${song.title.trim()}|${song.artist.trim()}`.toLowerCase();
}

function toOnlineSong(record: LrclibRecord): OnlineSong {
  return {
    id: String(record.id),
    title: record.trackName?.trim() ?? "",
    artist: record.artistName?.trim() ?? "",
    lyrics: record.plainLyrics?.trim() ?? "",
  };
}

async function getJson(path: string, signal: AbortSignal) {
  const response = await fetch(`${API_URL}${path}`, {
    signal,
    // LRCLIB asks apps to say who they are. Browsers may block this header.
    headers: Platform.OS === "web" ? {} : { "User-Agent": "StageBook/1.0.0" },
  });

  if (!response.ok) {
    throw new Error(`Lyrics service error: ${response.status}`);
  }

  return response.json();
}

// Search by title, artist or album.
export async function searchOnlineSongs(text: string, signal: AbortSignal) {
  const records: LrclibRecord[] = await getJson(
    `/search?q=${encodeURIComponent(text)}`,
    signal
  );

  // Skip songs without lyrics, and show each song once
  // (the same song is often listed again for every album).
  const found = new Map<string, OnlineSong>();

  for (const song of records.map(toOnlineSong)) {
    const key = songKey(song);

    if (song.title && song.lyrics && !found.has(key)) {
      found.set(key, song);
    }
  }

  return [...found.values()];
}

export async function getOnlineSong(id: string, signal: AbortSignal) {
  const record: LrclibRecord = await getJson(
    `/get/${encodeURIComponent(id)}`,
    signal
  );

  return toOnlineSong(record);
}
