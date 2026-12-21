
// MELODIFY — JioSaavn API Service

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5100";

const formatJioSaavnTrack = (track) => ({
  id: `jiosaavn-${track.id}`,
  originalId: track.id,
  title: track.song || "Unknown Song",
  artist:
    track.primary_artists ||
    track.singers ||
    track.music ||
    "Unknown Artist",
  album: track.album || "Single",
  image: track.image || "",
  audio: track.media_url || track.vlink || "",
  duration: Number(track.duration) || 180,
  source: "JioSaavn",
  hasPlayableAudio: Boolean(track.media_url || track.vlink),
  language: track.language || "Unknown",
  songUrl: track.perma_url || "",
});

export const searchJioSaavnTracks = async (query, limit = 20) => {
  if (!query?.trim()) return [];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const url = `${BASE_URL}/result/?query=${encodeURIComponent(
      query.trim()
    )}`;

    const response = await fetch(url, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`JioSaavn API error: ${response.status}`);
    }

    const data = await response.json();

    const songs = Array.isArray(data)
      ? data
      : Array.isArray(data.results)
        ? data.results
        : Array.isArray(data.data)
          ? data.data
          : [];

    const formattedTracks = songs
      .filter((song) => song.media_url || song.vlink)
      .map(formatJioSaavnTrack);

    return formattedTracks.slice(0, limit);
  } catch (error) {
    if (error.name === "AbortError") {
      console.warn("JioSaavn request timed out.");
    } else {
      console.error("JioSaavn search failed:", error);
    }

    return [];
  } finally {
    clearTimeout(timeoutId);
  }
};
