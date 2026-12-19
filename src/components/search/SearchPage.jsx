
import { useEffect, useState } from "react";
import { searchMelodifyTracks } from "../../api/melodifySearch";
import { usePlayer } from "../../context/PlayerContext";

export default function SearchPage({ initialQuery = "" }) {
  const { playTrack } = usePlayer();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = initialQuery.trim();

    if (!query) {
      setResults([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    const fetchResults = async () => {
      setLoading(true);
      setError("");
      setResults([]);

      try {
        const tracks = await searchMelodifyTracks(query, 24);

        if (!cancelled) {
          setResults(tracks);
        }
      } catch (err) {
        console.error("Melodify search error:", err);

        if (!cancelled) {
          setError("Unable to search songs. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchResults();

    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  return (
    <section className="search-page">
      <h1>Search Music</h1>
      <p>Find your favourite songs, artists and albums.</p>

      {initialQuery.trim() && (
        <h2>Results for "{initialQuery}"</h2>
      )}

      {loading && <p>Searching songs...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && initialQuery.trim() && results.length === 0 && (
        <p>No songs found. Try another search.</p>
      )}

      {!initialQuery.trim() && (
        <p>Search for a song or artist using the search bar above.</p>
      )}

      <div className="search-results">
        {results.map((track) => (
          <div className="search-result-card" key={track.id}>
            <img
              src={track.image || ""}
              alt={track.title}
              width="65"
              height="65"
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
            />

            <div className="search-result-info">
              <h3>{track.title}</h3>
              <p>{track.artist}</p>
            </div>

            <button
              type="button"
              disabled={!track.audio}
              onClick={() => playTrack(track, results)}
            >
              Play
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
