import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";

const GENRES = [
  { label: "🔥 Hits 2025",   query: "hits 2025" },
  { label: "🎤 Pop",         query: "pop music 2025" },
  { label: "🎸 Rock",        query: "rock songs" },
  { label: "🎹 R&B",         query: "rnb songs 2025" },
  { label: "🎧 Hip-Hop",     query: "hip hop 2025" },
  { label: "🌊 Chill",       query: "chill vibes music" },
  { label: "💃 Dance",       query: "dance hits" },
  { label: "🎻 Classical",   query: "classical music" },
  { label: "🇬🇧 UK",         query: "UK top hits 2025" },
  { label: "🎬 TV & Film",   query: "tv show soundtrack" },
];

type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  musicUrl: string;
  previewUrl: string;
  genre: string;
  type: "song" | "artist";
};

function makeArtworkUrl(raw: string, size = 300): string {
  if (!raw) return "";
  return raw.replace("{w}", String(size)).replace("{h}", String(size));
}

function parseSongs(data: any): Song[] {
  const results: Song[] = [];
  const songs: any[] = data?.results?.songs?.data || [];
  for (const s of songs) {
    const a = s.attributes || {};
    results.push({
      id: s.id,
      type: "song",
      title: a.name || "Unknown",
      artist: a.artistName || "",
      album: a.albumName || "",
      artworkUrl: makeArtworkUrl(a.artwork?.url || ""),
      musicUrl: a.url || "#",
      previewUrl: a.previews?.[0]?.url || "",
      genre: a.genreNames?.[0] || "",
    });
  }
  if (results.length === 0) {
    const artists: any[] = data?.results?.artists?.data || [];
    for (const ar of artists.slice(0, 12)) {
      const a = ar.attributes || {};
      results.push({
        id: ar.id,
        type: "artist",
        title: a.name || "Unknown",
        artist: a.genreNames?.[0] || "Artist",
        album: a.editorialNotes?.short || "",
        artworkUrl: makeArtworkUrl(a.artwork?.url || ""),
        musicUrl: a.url || "#",
        previewUrl: "",
        genre: a.genreNames?.[0] || "",
      });
    }
  }
  return results;
}

/* ── Audio engine (singleton) ── */
type PlayerState = { songId: string; playing: boolean; progress: number; duration: number };

function PlayIcon() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
      <path d="M0 0L11 6.5L0 13V0Z"/>
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
      <rect x="0" y="0" width="4" height="13"/>
      <rect x="7" y="0" width="4" height="13"/>
    </svg>
  );
}

function SongCard({
  song, rank, player, onPlay, onPause,
}: {
  song: Song;
  rank?: number;
  player: PlayerState | null;
  onPlay: (song: Song) => void;
  onPause: () => void;
}) {
  const isActive  = player?.songId === song.id;
  const isPlaying = isActive && player?.playing;
  const progress  = isActive ? (player?.progress || 0) : 0;
  const duration  = isActive ? (player?.duration || 0) : 0;
  const hasPreview = !!song.previewUrl;

  function fmt(s: number) {
    if (!s || isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  return (
    <div
      data-testid={`song-card-${song.id}`}
      style={{
        display: "flex", flexDirection: "column",
        borderRadius: 14, overflow: "hidden",
        background: isActive ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}`,
        transition: "background 0.15s, border-color 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px" }}>
        {rank !== undefined && (
          <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.28)", minWidth: 22, textAlign: "right", flexShrink: 0 }}>
            {rank}
          </span>
        )}

        {/* Artwork */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          {song.artworkUrl ? (
            <img src={song.artworkUrl} alt={song.title}
              style={{ width: 50, height: 50, borderRadius: song.type === "artist" ? "50%" : 10, objectFit: "cover", display: "block" }}
            />
          ) : (
            <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 22 }}>{song.type === "artist" ? "🎤" : "🎵"}</span>
            </div>
          )}
          {/* Pulse ring when playing */}
          {isPlaying && (
            <div style={{ position: "absolute", inset: -3, borderRadius: song.type === "artist" ? "50%" : 13, border: "2px solid rgba(255,255,255,0.5)", animation: "pulse-ring 1.5s ease-out infinite" }} />
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {song.title}
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {song.artist}{song.album && song.type === "song" ? ` · ${song.album}` : ""}
          </div>
          {song.genre && (
            <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "rgba(255,255,255,0.3)" }}>
              {song.genre}
            </span>
          )}
        </div>

        {/* Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          {/* Play / Pause */}
          {hasPreview && (
            <button
              data-testid={`button-play-${song.id}`}
              onClick={() => isPlaying ? onPause() : onPlay(song)}
              title={isPlaying ? "Pause preview" : "Play 30s preview"}
              style={{
                width: 36, height: 36, borderRadius: "50%", border: "none", cursor: "pointer",
                background: isPlaying ? "#fff" : "rgba(255,255,255,0.15)",
                color: isPlaying ? "#000" : "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.15s, transform 0.1s",
                flexShrink: 0,
              }}
              onMouseOver={e => (e.currentTarget.style.transform = "scale(1.08)")}
              onMouseOut={e => (e.currentTarget.style.transform = "scale(1)")}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
          )}
          {/* Apple Music link */}
          <a href={song.musicUrl} target="_blank" rel="noopener noreferrer"
            title="Open in Apple Music"
            style={{ color: "rgba(255,255,255,0.3)", display: "flex", transition: "color 0.15s" }}
            onMouseOver={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)")}
            onMouseOut={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>
        </div>
      </div>

      {/* Progress bar — only when active */}
      {isActive && duration > 0 && (
        <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", minWidth: 30 }}>{fmt(progress)}</span>
          <div style={{ flex: 1, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${duration ? (progress / duration) * 100 : 0}%`, background: "#fff", borderRadius: 2, transition: "width 0.5s linear" }} />
          </div>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", minWidth: 30, textAlign: "right" }}>{fmt(duration)}</span>
        </div>
      )}
    </div>
  );
}

function SkeletonRow() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 14, background: "rgba(255,255,255,0.03)" }}>
      <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(255,255,255,0.07)", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 14, borderRadius: 6, background: "rgba(255,255,255,0.07)", marginBottom: 8, width: "60%" }} />
        <div style={{ height: 11, borderRadius: 6, background: "rgba(255,255,255,0.05)", width: "40%" }} />
      </div>
    </div>
  );
}

/* ── Now Playing bar ── */
function NowPlayingBar({ song, player, onPause, onResume }: {
  song: Song; player: PlayerState; onPause: () => void; onResume: () => void;
}) {
  const progress = player.progress || 0;
  const duration = player.duration || 0;
  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200,
      background: "rgba(15,15,15,0.95)", backdropFilter: "blur(16px)",
      borderTop: "1px solid rgba(255,255,255,0.1)",
      padding: "10px 24px 12px",
    }}>
      {/* Progress bar at very top */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.1)" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "#fff", transition: "width 0.5s linear" }} />
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", alignItems: "center", gap: 14 }}>
        {song.artworkUrl && (
          <img src={song.artworkUrl} alt={song.title}
            style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {song.title}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {song.artist} · 30s preview
          </div>
        </div>
        <button
          onClick={player.playing ? onPause : onResume}
          style={{
            width: 38, height: 38, borderRadius: "50%", border: "none",
            background: "#fff", color: "#000", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {player.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <a href={song.musicUrl} target="_blank" rel="noopener noreferrer"
          style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none", flexShrink: 0, fontWeight: 600 }}
        >
          Apple Music ↗
        </a>
      </div>
    </div>
  );
}

/* ── Main page ── */
export default function ShazamPage() {
  const [query, setQuery]                   = useState("");
  const [searchResults, setSearchResults]   = useState<Song[]>([]);
  const [discover, setDiscover]             = useState<Song[]>([]);
  const [genre, setGenre]                   = useState(GENRES[0].query);
  const [searching, setSearching]           = useState(false);
  const [loadingDiscover, setLoadingDiscover] = useState(true);
  const [searchError, setSearchError]       = useState("");
  const [discoverError, setDiscoverError]   = useState("");
  const [hasSearched, setHasSearched]       = useState(false);

  // Player state
  const [player, setPlayer]     = useState<PlayerState | null>(null);
  const [nowPlaying, setNowPlaying] = useState<Song | null>(null);
  const audioRef  = useRef<HTMLAudioElement | null>(null);
  const timerRef  = useRef<ReturnType<typeof setTimeout>>();
  const rafRef    = useRef<number>();

  useEffect(() => { fetchDiscover(genre); }, [genre]);

  // Cleanup on unmount
  useEffect(() => () => {
    audioRef.current?.pause();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  function tickProgress() {
    const audio = audioRef.current;
    if (!audio) return;
    setPlayer(p => p ? { ...p, progress: audio.currentTime, duration: audio.duration || 0 } : p);
    rafRef.current = requestAnimationFrame(tickProgress);
  }

  const playTrack = useCallback((song: Song) => {
    if (!song.previewUrl) return;

    // Stop existing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const audio = new Audio(song.previewUrl);
    audioRef.current = audio;

    setNowPlaying(song);
    setPlayer({ songId: song.id, playing: true, progress: 0, duration: 0 });

    audio.addEventListener("loadedmetadata", () => {
      setPlayer(p => p ? { ...p, duration: audio.duration } : p);
    });
    audio.addEventListener("ended", () => {
      setPlayer(p => p ? { ...p, playing: false, progress: 0 } : p);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    });

    audio.play().then(() => {
      rafRef.current = requestAnimationFrame(tickProgress);
    }).catch(() => {});
  }, []);

  const pauseTrack = useCallback(() => {
    audioRef.current?.pause();
    setPlayer(p => p ? { ...p, playing: false } : p);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const resumeTrack = useCallback(() => {
    audioRef.current?.play().then(() => {
      setPlayer(p => p ? { ...p, playing: true } : p);
      rafRef.current = requestAnimationFrame(tickProgress);
    }).catch(() => {});
  }, []);

  async function fetchDiscover(g: string) {
    setLoadingDiscover(true);
    setDiscoverError("");
    try {
      const res = await fetch(`/api/shazam/discover?genre=${encodeURIComponent(g)}`);
      const data = await res.json();
      setDiscover(parseSongs(data));
    } catch {
      setDiscoverError("Could not load discover results.");
    } finally {
      setLoadingDiscover(false);
    }
  }

  function handleQueryChange(val: string) {
    setQuery(val);
    clearTimeout(timerRef.current);
    if (!val.trim()) { setSearchResults([]); setHasSearched(false); return; }
    timerRef.current = setTimeout(() => doSearch(val), 350);
  }

  async function doSearch(term: string) {
    setSearching(true);
    setSearchError("");
    setHasSearched(true);
    try {
      const res = await fetch(`/api/shazam/search?term=${encodeURIComponent(term)}`);
      const data = await res.json();
      setSearchResults(parseSongs(data));
    } catch {
      setSearchError("Search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearTimeout(timerRef.current);
    if (query.trim()) doSearch(query);
  }

  const showSearch = query.trim().length > 0;
  const hasPlayer  = !!nowPlaying && !!player;

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f0f", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      {/* Header */}
      <div style={{ padding: "18px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 14 }}>
        <Link href="/" style={{ color: "rgba(255,255,255,0.4)", textDecoration: "none", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Home
        </Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>·</span>
        <span style={{ fontSize: 15, fontWeight: 700 }}>🎵 Shazam Explorer</span>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: `44px 20px ${hasPlayer ? "120px" : "80px"}` }}>
        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>🎵</div>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 40px)", fontWeight: 800, margin: "0 0 10px", letterSpacing: "-0.5px" }}>
            Shazam Explorer
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.42)", margin: 0 }}>
            Search any song, artist or TV show — then hit ▶ to preview right here
          </p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSubmit} style={{ marginBottom: 44 }}>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
              {searching ? (
                <div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.15)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="2.5">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              )}
            </div>
            <input
              data-testid="input-shazam-search"
              value={query}
              onChange={e => handleQueryChange(e.target.value)}
              placeholder="Search songs, artists, albums, TV show soundtracks…"
              style={{
                width: "100%", boxSizing: "border-box",
                padding: "17px 17px 17px 50px", fontSize: 15,
                fontFamily: "Inter, sans-serif",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.11)",
                borderRadius: 16, color: "#fff", outline: "none",
                transition: "border-color 0.15s",
              }}
              onFocus={e => (e.target.style.borderColor = "rgba(255,255,255,0.32)")}
              onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.11)")}
            />
            {query && (
              <button type="button"
                onClick={() => { setQuery(""); setSearchResults([]); setHasSearched(false); }}
                style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4 }}
              >×</button>
            )}
          </div>
        </form>

        {/* Search Results */}
        {showSearch && (
          <div style={{ marginBottom: 52 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 16 }}>
              {searching ? "Searching…" : searchError ? "Error" : `Results for "${query}"`}
            </p>
            {searchError && <p style={{ color: "#f87171", fontSize: 14 }}>{searchError}</p>}
            {!searching && !searchError && hasSearched && searchResults.length === 0 && (
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>No results — try a different search.</p>
            )}
            {searching && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
              </div>
            )}
            {!searching && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {searchResults.map((song, i) => (
                  <SongCard key={song.id + i} song={song} rank={i + 1}
                    player={player} onPlay={playTrack} onPause={pauseTrack} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Discover */}
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 16 }}>
            Discover
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            {GENRES.map(g => (
              <button key={g.query} data-testid={`button-genre-${g.query}`}
                onClick={() => setGenre(g.query)}
                style={{
                  padding: "7px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                  border: "1px solid",
                  borderColor: genre === g.query ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.1)",
                  background: genre === g.query ? "rgba(255,255,255,0.11)" : "transparent",
                  color: genre === g.query ? "#fff" : "rgba(255,255,255,0.42)",
                  cursor: "pointer", transition: "all 0.15s", fontFamily: "Inter, sans-serif",
                }}
              >{g.label}</button>
            ))}
          </div>

          {discoverError && <p style={{ color: "#f87171", fontSize: 14 }}>{discoverError}</p>}

          {loadingDiscover ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {discover.length === 0 && !discoverError && (
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>No results for this genre.</p>
              )}
              {discover.map((song, i) => (
                <SongCard key={song.id + i} song={song} rank={i + 1}
                  player={player} onPlay={playTrack} onPause={pauseTrack} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Now Playing bar */}
      {hasPlayer && nowPlaying && (
        <NowPlayingBar song={nowPlaying} player={player!}
          onPause={pauseTrack} onResume={resumeTrack} />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring {
          0%   { opacity: 0.8; transform: scale(1); }
          100% { opacity: 0;   transform: scale(1.3); }
        }
        ::placeholder { color: rgba(255,255,255,0.28); }
      `}</style>
    </div>
  );
}
