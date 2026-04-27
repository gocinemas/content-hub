import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";

const GENRES = [
  { label: "🔥 Hits 2025",     query: "hits 2025" },
  { label: "🎤 Pop",           query: "pop music 2025" },
  { label: "🎸 Rock",          query: "rock songs" },
  { label: "🎹 R&B",           query: "rnb songs 2025" },
  { label: "🎧 Hip-Hop",       query: "hip hop 2025" },
  { label: "🌊 Chill",         query: "chill vibes music" },
  { label: "💃 Dance",         query: "dance hits" },
  { label: "🎻 Classical",     query: "classical music" },
  { label: "🇬🇧 UK",           query: "UK top hits 2025" },
  { label: "🎬 TV & Film",     query: "tv show soundtrack" },
];

type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  musicUrl: string;
  genre: string;
  type: "song" | "artist";
};

function artworkUrl(raw: string, size = 300): string {
  if (!raw) return "";
  return raw.replace("{w}", String(size)).replace("{h}", String(size));
}

function parseSongs(data: any): Song[] {
  const results: Song[] = [];

  // Songs
  const songs: any[] = data?.results?.songs?.data || [];
  for (const s of songs) {
    const a = s.attributes || {};
    results.push({
      id: s.id,
      type: "song",
      title: a.name || "Unknown",
      artist: a.artistName || "",
      album: a.albumName || "",
      artworkUrl: artworkUrl(a.artwork?.url || ""),
      musicUrl: a.url || "#",
      genre: a.genreNames?.[0] || "",
    });
  }

  // Artists (shown when no songs found)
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
        artworkUrl: artworkUrl(a.artwork?.url || ""),
        musicUrl: a.url || "#",
        genre: a.genreNames?.[0] || "",
      });
    }
  }

  return results;
}

function SongCard({ song, rank }: { song: Song; rank?: number }) {
  return (
    <a
      href={song.musicUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={`song-card-${song.id}`}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "12px 16px", borderRadius: 14, textDecoration: "none",
        background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
        transition: "background 0.15s, border-color 0.15s", cursor: "pointer",
      }}
      onMouseOver={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.background = "rgba(255,255,255,0.09)";
        el.style.borderColor = "rgba(255,255,255,0.18)";
      }}
      onMouseOut={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.background = "rgba(255,255,255,0.04)";
        el.style.borderColor = "rgba(255,255,255,0.08)";
      }}
    >
      {rank !== undefined && (
        <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.28)", minWidth: 22, textAlign: "right" }}>
          {rank}
        </span>
      )}
      {song.artworkUrl ? (
        <img
          src={song.artworkUrl}
          alt={song.title}
          style={{ width: 50, height: 50, borderRadius: song.type === "artist" ? "50%" : 10, objectFit: "cover", flexShrink: 0 }}
        />
      ) : (
        <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(255,255,255,0.1)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 22 }}>{song.type === "artist" ? "🎤" : "🎵"}</span>
        </div>
      )}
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
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
    </a>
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

export default function ShazamPage() {
  const [query, setQuery]               = useState("");
  const [searchResults, setSearchResults] = useState<Song[]>([]);
  const [discover, setDiscover]         = useState<Song[]>([]);
  const [genre, setGenre]               = useState(GENRES[0].query);
  const [searching, setSearching]       = useState(false);
  const [loadingDiscover, setLoadingDiscover] = useState(true);
  const [searchError, setSearchError]   = useState("");
  const [discoverError, setDiscoverError] = useState("");
  const [hasSearched, setHasSearched]   = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { fetchDiscover(genre); }, [genre]);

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
  const activeGenreLabel = GENRES.find(g => g.query === genre)?.label || "";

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

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "44px 20px 80px" }}>
        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>🎵</div>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 40px)", fontWeight: 800, margin: "0 0 10px", letterSpacing: "-0.5px" }}>
            Shazam Explorer
          </h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.42)", margin: 0 }}>
            Search any song, artist, album or TV show soundtrack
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
              <button
                type="button"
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
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>No results found — try a different search.</p>
            )}
            {searching && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
              </div>
            )}
            {!searching && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {searchResults.map((song, i) => <SongCard key={song.id + i} song={song} rank={i + 1} />)}
              </div>
            )}
          </div>
        )}

        {/* Discover */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", margin: 0 }}>
              Discover
            </p>
          </div>

          {/* Genre pills */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            {GENRES.map(g => (
              <button
                key={g.query}
                data-testid={`button-genre-${g.query}`}
                onClick={() => setGenre(g.query)}
                style={{
                  padding: "7px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                  border: "1px solid",
                  borderColor: genre === g.query ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.1)",
                  background: genre === g.query ? "rgba(255,255,255,0.11)" : "transparent",
                  color: genre === g.query ? "#fff" : "rgba(255,255,255,0.42)",
                  cursor: "pointer", transition: "all 0.15s", fontFamily: "Inter, sans-serif",
                }}
              >
                {g.label}
              </button>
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
              {discover.map((song, i) => <SongCard key={song.id + i} song={song} rank={i + 1} />)}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        ::placeholder { color: rgba(255,255,255,0.28); }
      `}</style>
    </div>
  );
}
