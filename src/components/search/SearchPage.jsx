
import { useEffect, useState } from "react";
import {
  Play,
  Plus,
  Music2,
  Search,
  LoaderCircle,
  AlertCircle,
  Disc3,
} from "lucide-react";

import { searchMelodifyTracks } from "../../api/melodifySearch";
import { usePlayer } from "../../context/PlayerContext";
import "./SearchPage.css";

export default function SearchPage({ initialQuery = "" }) {
  const { playTrack, addToQueue, currentTrack, isPlaying } = usePlayer();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [playingId, setPlayingId] = useState(null);

  useEffect(() => {
    const query = initialQuery.trim();

    if (!query) {
      setResults([]);
      setError("");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchSongs = async () => {
      setLoading(true);
      setError("");
      setResults([]);

      try {
        const tracks = await searchMelodifyTracks(query, 24);

        if (!cancelled) {
          setResults(tracks);
        }
      } catch (err) {
        console.error("Search failed:", err);

        if (!cancelled) {
          setError("Something went wrong. Please try searching again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchSongs();

    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  const handlePlay = async (track) => {
    setPlayingId(track.id);

    try {
      await playTrack(track, results);
    } finally {
      setPlayingId(null);
    }
  };

  const formatDuration = (seconds) => {
    const value = Number(seconds);

    if (!Number.isFinite(value) || value <= 0) return "--:--";

    const minutes = Math.floor(value / 60);
    const remainingSeconds = Math.floor(value % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  return (
    <section className="search-page">
      <div className="search-heading">
        <div className="search-heading-icon">
          <Search size={23} />
        </div>

        <div>
          <span className="search-eyebrow">YOUR MUSIC DISCOVERY</span>
          <h1>Find your sound.</h1>
          <p>Discover songs, artists and albums you love.</p>
        </div>
      </div>

      {initialQuery.trim() && (
        <div className="search-results-heading">
          <div>
            <span className="search-eyebrow">SEARCH RESULTS</span>
            <h2>"{initialQuery}"</h2>
          </div>

          {!loading && !error && (
            <span className="search-result-count">
              {results.length} tracks found
            </span>
          )}
        </div>
      )}

      {!initialQuery.trim() && (
        <div className="search-empty-start">
          <div className="search-empty-icon">
            <Disc3 size={36} />
          </div>
          <h2>What do you want to listen to?</h2>
          <p>Search for your favourite song or artist above.</p>
        </div>
      )}

      {loading && (
        <div className="search-loading">
          <LoaderCircle className="search-spinner" size={25} />
          <span>Finding music for you...</span>

          <div className="search-skeleton-grid">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div className="search-skeleton" key={item}>
                <div className="skeleton-artwork" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="search-message search-error">
          <AlertCircle size={22} />
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && initialQuery.trim() && results.length === 0 && (
        <div className="search-message">
          <Music2 size={25} />
          <h3>No songs found</h3>
          <p>Try another song name or artist.</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="search-track-grid">
          {results.map((track, index) => {
            const isCurrentTrack = currentTrack?.id === track.id;
            const isThisLoading = playingId === track.id;

            return (
              <article className="search-track-card" key={track.id}>
                <div className="search-artwork-wrapper">
                  <img
                    className="search-track-artwork"
                    src={track.image || ""}
                    alt={track.title}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />

                  <div className="search-artwork-placeholder">
                    <Music2 size={30} />
                  </div>

                  <button
                    className="search-card-play"
                    type="button"
                    disabled={!track.audio || isThisLoading}
                    onClick={() => handlePlay(track)}
                    aria-label={`Play ${track.title}`}
                  >
                    {isThisLoading ? (
                      <LoaderCircle className="search-spinner" size={21} />
                    ) : (
                      <Play size={22} fill="currentColor" />
                    )}
                  </button>
                </div>

                <div className="search-track-details">
                  <div className="search-track-title-row">
                    <h3 title={track.title}>{track.title}</h3>
                    {isCurrentTrack && isPlaying && (
                      <span className="search-playing-indicator">
                        PLAYING
                      </span>
                    )}
                  </div>

                  <p title={track.artist}>{track.artist}</p>

                  <div className="search-track-footer">
                    <span className="search-track-source">
                      {track.source || "Music"}
                    </span>

                    <span className="search-track-duration">
                      {formatDuration(track.duration)}
                    </span>

                    <button
                      className="search-add-queue"
                      type="button"
                      onClick={() => addToQueue(track)}
                      title="Add to queue"
                      aria-label={`Add ${track.title} to queue`}
                    >
                      <Plus size={19} />
                    </button>
                  </div>
                </div>

                <span className="search-track-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
