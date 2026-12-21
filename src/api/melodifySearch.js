
import { searchJioSaavnTracks } from "./jiosaavnApi";
import { FALLBACK_AUDIO_TRACKS } from "../data/mockData";

export const searchMelodifyTracks = async (query, limit = 24) => {
  if (!query?.trim()) return [];

  const tracks = await searchJioSaavnTracks(query, limit);

  // Return real search results, not unrelated mock songs.
  if (tracks.length > 0) {
    return tracks.slice(0, limit);
  }

  return [];
};
