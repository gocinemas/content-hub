import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";

/* ── Types ── */
type Track = {
  id: string;
  rank: number;
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  spotifyUrl: string;
  previewUrl: string;
  duration: number;
  popularity: number;
};

type Bookmark = {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  artworkUrl: string | null;
  spotifyUrl: string | null;
  previewUrl: string | null;
  spotifyId: string | null;
  country: string | null;
  savedAt: string;
};

type PlayerState = {
  trackId: string;
  playing: boolean;
  progress: number;
  duration: number;
} | null;

type Tab = "charts" | "search" | "saved";

/* ── Countries ── */
const QUICK_COUNTRIES = [
  { code: "global", label: "🌍 Global" },
  { code: "gb",     label: "🇬🇧 UK" },
  { code: "us",     label: "🇺🇸 US" },
  { code: "in",     label: "🇮🇳 India" },
];

const ALL_COUNTRIES = [
  { code: "global", label: "🌍 Global Top 50" },
  { code: "gb",     label: "🇬🇧 United Kingdom" },
  { code: "us",     label: "🇺🇸 United States" },
  { code: "in",     label: "🇮🇳 India" },
  { code: "au",     label: "🇦🇺 Australia" },
  { code: "ca",     label: "🇨🇦 Canada" },
  { code: "de",     label: "🇩🇪 Germany" },
  { code: "fr",     label: "🇫🇷 France" },
  { code: "br",     label: "🇧🇷 Brazil" },
  { code: "mx",     label: "🇲🇽 Mexico" },
  { code: "ng",     label: "🇳🇬 Nigeria" },
  { code: "za",     label: "🇿🇦 South Africa" },
  { code: "jp",     label: "🇯🇵 Japan" },
  { code: "kr",     label: "🇰🇷 South Korea" },
  { code: "ph",     label: "🇵🇭 Philippines" },
  { code: "id",     label: "🇮🇩 Indonesia" },
  { code: "sg",     label: "🇸🇬 Singapore" },
];

/* ── Helpers ── */
function fmt(secs: number) {
  if (!secs) return "";
  return `${Math.floor(secs / 60)}:${Math.floor(secs % 60).toString().padStart(2, "0")}`;
}

function countryLabel(code: string) {
  return ALL_COUNTRIES.find(c => c.code === code)?.label || code.toUpperCase();
}

/* ── Icons ── */
function PlayIcon() {
  return <svg width="10" height="13" viewBox="0 0 10 13" fill="currentColor"><path d="M0 0L10 6.5L0 13V0Z"/></svg>;
}
function PauseIcon() {
  return <svg width="10" height="13" viewBox="0 0 10 13" fill="currentColor"><rect x="0" y="0" width="3.5" height="13"/><rect x="6.5" y="0" width="3.5" height="13"/></svg>;
}
function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
  );
}
function SpotifyIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
    </svg>
  );
}
function SearchIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>;
}
function TrashIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
}

/* ── Global audio manager (singleton) ── */
let globalAudio: HTMLAudioElement | null = null;
let globalSetPlayer: ((p: PlayerState) => void) | null = null;

function getAudio() {
  if (!globalAudio) globalAudio = new Audio();
  return globalAudio;
}

/* ── Track Card ── */
function TrackCard({ track, player, onPlay, onPause, bookmarked, onBookmark }: {
  track: Track;
  player: PlayerState;
  onPlay: (t: Track) => void;
  onPause: () => void;
  bookmarked: boolean;
  onBookmark: (t: Track) => void;
}) {
  const isActive = player?.trackId === track.id;
  const isPlaying = isActive && player?.playing;
  const progress = isActive ? (player?.progress || 0) : 0;
  const dur = isActive ? (player?.duration || 0) : 0;
  const hasPreview = !!track.previewUrl;

  return (
    <div data-testid={`track-card-${track.id}`} style={{
      display: "flex", flexDirection: "column", borderRadius: 12, overflow: "hidden",
      background: isActive ? "rgba(30,215,96,0.08)" : "rgba(255,255,255,0.04)",
      border: `1px solid ${isActive ? "rgba(30,215,96,0.25)" : "rgba(255,255,255,0.07)"}`,
      transition: "all 0.15s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px" }}>
        {/* Rank */}
        <span style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.25)", minWidth: 20, textAlign: "right", flexShrink: 0 }}>
          {track.rank}
        </span>

        {/* Artwork */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          {track.artworkUrl ? (
            <img src={track.artworkUrl} alt={track.title}
              style={{ width: 46, height: 46, borderRadius: 8, objectFit: "cover", display: "block" }} />
          ) : (
            <div style={{ width: 46, height: 46, borderRadius: 8, background: "rgba(30,215,96,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 20 }}>🎵</span>
            </div>
          )}
          {isPlaying && <div style={{ position: "absolute", inset: -2, borderRadius: 10, border: "2px solid rgba(30,215,96,0.6)", animation: "pulse-ring 1.5s ease-out infinite" }} />}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{track.title}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {track.artist}{track.album ? ` · ${track.album}` : ""}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {/* Duration */}
          {track.duration > 0 && !isActive && (
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", minWidth: 32, textAlign: "right" }}>{fmt(track.duration)}</span>
          )}

          {/* Bookmark */}
          <button onClick={() => onBookmark(track)} title={bookmarked ? "Saved" : "Save"} data-testid={`bookmark-${track.id}`}
            style={{ background: "none", border: "none", cursor: "pointer", color: bookmarked ? "#1ed760" : "rgba(255,255,255,0.3)", padding: 6, display: "flex", transition: "color 0.15s" }}>
            <BookmarkIcon filled={bookmarked} />
          </button>

          {/* Play/Pause */}
          {hasPreview ? (
            <button data-testid={`play-${track.id}`}
              onClick={() => isPlaying ? onPause() : onPlay(track)}
              style={{ width: 34, height: 34, borderRadius: "50%", border: "none", cursor: "pointer", background: isPlaying ? "#1ed760" : "rgba(255,255,255,0.12)", color: isPlaying ? "#000" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}>
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
          ) : (
            <div style={{ width: 34, height: 34, flexShrink: 0 }} />
          )}

          {/* Open in Spotify */}
          <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer" title="Open in Spotify"
            style={{ color: "rgba(255,255,255,0.25)", display: "flex", transition: "color 0.15s" }}
            onMouseOver={e => ((e.currentTarget as HTMLElement).style.color = "#1ed760")}
            onMouseOut={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.25)")}
            data-testid={`spotify-link-${track.id}`}>
            <SpotifyIcon size={14} />
          </a>
        </div>
      </div>

      {/* Progress bar */}
      {isActive && dur > 0 && (
        <div style={{ padding: "0 14px 9px", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", minWidth: 28 }}>{fmt(progress)}</span>
          <div style={{ flex: 1, height: 2, borderRadius: 2, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${dur ? (progress / dur) * 100 : 0}%`, background: "#1ed760", borderRadius: 2, transition: "width 0.5s linear" }} />
          </div>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", minWidth: 28, textAlign: "right" }}>{fmt(dur)}</span>
        </div>
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 12, background: "rgba(255,255,255,0.03)" }}>
      <div style={{ width: 20, height: 12, borderRadius: 4, background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
      <div style={{ width: 46, height: 46, borderRadius: 8, background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ height: 13, borderRadius: 5, background: "rgba(255,255,255,0.06)", marginBottom: 7, width: "55%" }} />
        <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.04)", width: "40%" }} />
      </div>
    </div>
  );
}

/* ── Now Playing Bar ── */
function NowPlayingBar({ track, player, onPause, onResume }: {
  track: Track; player: PlayerState; onPause: () => void; onResume: () => void;
}) {
  const pct = player?.duration ? (player.progress / player.duration) * 100 : 0;
  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200, background: "rgba(10,10,10,0.97)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.08)", padding: "10px 24px 12px" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.06)" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "#1ed760", transition: "width 0.5s linear" }} />
      </div>
      <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", alignItems: "center", gap: 14 }}>
        {track.artworkUrl && <img src={track.artworkUrl} alt={track.title} style={{ width: 40, height: 40, borderRadius: 7, objectFit: "cover", flexShrink: 0 }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{track.title}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{track.artist} · 30s preview</div>
        </div>
        <button onClick={player?.playing ? onPause : onResume}
          style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: "#1ed760", color: "#000", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {player?.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer"
          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#1ed760", textDecoration: "none", flexShrink: 0, fontWeight: 600 }}>
          <SpotifyIcon size={13} /> Open
        </a>
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function SpotifyPage() {
  const [tab, setTab] = useState<Tab>("charts");
  const [country, setCountry] = useState("global");
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [charts, setCharts] = useState<Track[]>([]);
  const [chartsSource, setChartsSource] = useState<"spotify" | "shazam" | null>(null);
  const [chartsLoading, setChartsLoading] = useState(false);
  const [chartsError, setChartsError] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [searching, setSearching] = useState(false);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<Set<string>>(new Set());
  const [player, setPlayer] = useState<PlayerState>(null);
  const [nowPlaying, setNowPlaying] = useState<Track | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  /* ── Audio ── */
  function getAudioEl() {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener("timeupdate", () => {
        setPlayer(p => p ? { ...p, progress: audioRef.current!.currentTime } : null);
      });
      audioRef.current.addEventListener("durationchange", () => {
        setPlayer(p => p ? { ...p, duration: audioRef.current!.duration } : null);
      });
      audioRef.current.addEventListener("ended", () => {
        setPlayer(p => p ? { ...p, playing: false } : null);
      });
    }
    return audioRef.current;
  }

  function playTrack(track: Track) {
    if (!track.previewUrl) return;
    const audio = getAudioEl();
    if (player?.trackId === track.id && !player.playing) {
      audio.play();
      setPlayer(p => p ? { ...p, playing: true } : null);
      return;
    }
    audio.src = track.previewUrl;
    audio.play().catch(() => {});
    setPlayer({ trackId: track.id, playing: true, progress: 0, duration: 0 });
    setNowPlaying(track);
  }

  function pauseTrack() {
    getAudioEl().pause();
    setPlayer(p => p ? { ...p, playing: false } : null);
  }

  function resumeTrack() {
    getAudioEl().play().catch(() => {});
    setPlayer(p => p ? { ...p, playing: true } : null);
  }

  useEffect(() => () => { audioRef.current?.pause(); }, []);

  /* ── Load bookmarks ── */
  async function loadBookmarks() {
    try {
      const r = await fetch("/api/spotify/bookmarks");
      const data = await r.json();
      if (Array.isArray(data)) {
        setBookmarks(data);
        setBookmarkIds(new Set(data.map((b: Bookmark) => b.spotifyId || "").filter(Boolean)));
      }
    } catch {}
  }

  useEffect(() => { loadBookmarks(); }, []);

  /* ── Load charts ── */
  async function loadCharts(c: string) {
    setChartsLoading(true);
    setChartsError("");
    setCharts([]);
    setChartsSource(null);
    try {
      const r = await fetch(`/api/spotify/charts?country=${c}`);
      const data = await r.json();
      if (data.error) { setChartsError(data.error); }
      else {
        setCharts(data.tracks || []);
        setChartsSource(data.source || "spotify");
      }
    } catch {
      setChartsError("Failed to load charts. Please try again.");
    } finally {
      setChartsLoading(false);
    }
  }

  useEffect(() => { loadCharts(country); }, [country]);

  /* ── Search ── */
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();
  function handleSearchInput(q: string) {
    setSearchQ(q);
    clearTimeout(searchTimeout.current);
    if (!q.trim()) { setSearchResults([]); return; }
    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`);
        const data = await r.json();
        setSearchResults(data.tracks || []);
      } catch {} finally { setSearching(false); }
    }, 400);
  }

  /* ── Bookmark ── */
  async function toggleBookmark(track: Track) {
    if (bookmarkIds.has(track.id)) {
      const bm = bookmarks.find(b => b.spotifyId === track.id);
      if (!bm) return;
      await fetch(`/api/spotify/bookmarks/${bm.id}`, { method: "DELETE" });
    } else {
      await fetch("/api/spotify/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: track.title, artist: track.artist, album: track.album || null,
          artworkUrl: track.artworkUrl || null, spotifyUrl: track.spotifyUrl || null,
          previewUrl: track.previewUrl || null, spotifyId: track.id,
          country: country !== "global" ? countryLabel(country) : "Global",
        }),
      });
    }
    await loadBookmarks();
  }

  const filteredCountries = ALL_COUNTRIES.filter(c =>
    c.label.toLowerCase().includes(countrySearch.toLowerCase())
  );

  const currentCountryLabel = ALL_COUNTRIES.find(c => c.code === country)?.label || "Global";

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#0e1a0e 0%,#0c0c0c 40%,#121212 100%)", fontFamily: "Inter,sans-serif", color: "#fff" }}>
      <style>{`
        @keyframes pulse-ring { 0%{opacity:1;transform:scale(1)} 100%{opacity:0;transform:scale(1.3)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
      `}</style>

      {/* ── Header ── */}
      <header style={{ padding: "0 24px", height: 56, display: "flex", alignItems: "center", gap: 14, borderBottom: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, background: "rgba(10,20,10,0.92)", backdropFilter: "blur(20px)", zIndex: 50 }}>
        <a href="/" style={{ fontSize: 15, fontWeight: 900, letterSpacing: "-0.5px", color: "#fff", textDecoration: "none" }}>
          Human<span style={{ color: "#1ed760" }}>Agency</span>
        </a>
        <span style={{ color: "rgba(255,255,255,0.2)" }}>›</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <SpotifyIcon size={16} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>Charts</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <Link href="/shazam" style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", textDecoration: "none", display: "flex", alignItems: "center", gap: 5 }}
            onMouseOver={(e: any) => e.currentTarget.style.color = "rgba(255,255,255,0.7)"}
            onMouseOut={(e: any) => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}>
            🎵 Shazam
          </Link>
        </div>
      </header>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: nowPlaying ? "24px 16px 100px" : "24px 16px 48px" }}>

        {/* ── Hero ── */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(30,215,96,0.1)", border: "1px solid rgba(30,215,96,0.2)", borderRadius: 40, padding: "8px 20px", marginBottom: 16 }}>
            <SpotifyIcon size={18} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1ed760" }}>Spotify Charts</span>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: "-1px", margin: "0 0 8px", lineHeight: 1.1 }}>Top 20 Right Now</h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", margin: 0 }}>Real-time charts · 30s previews · Bookmark your favourites</p>
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 4 }}>
          {([["charts","📊 Charts"],["search","🔍 Search"],["saved","🔖 Saved"]] as const).map(([t, label]) => (
            <button key={t} onClick={() => { setTab(t); if (t === "search") setTimeout(() => searchRef.current?.focus(), 50); }}
              style={{ flex: 1, padding: "9px 0", borderRadius: 9, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "all .15s",
                background: tab === t ? "#1ed760" : "transparent",
                color: tab === t ? "#000" : "rgba(255,255,255,0.45)" }}
              data-testid={`tab-${t}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ── CHARTS TAB ── */}
        {tab === "charts" && (
          <div>
            {/* Country selector */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                {QUICK_COUNTRIES.map(c => (
                  <button key={c.code} onClick={() => { setCountry(c.code); setShowCountryPicker(false); }}
                    data-testid={`country-${c.code}`}
                    style={{ padding: "7px 14px", borderRadius: 20, border: "1.5px solid", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all .15s",
                      borderColor: country === c.code ? "#1ed760" : "rgba(255,255,255,0.12)",
                      background: country === c.code ? "rgba(30,215,96,0.15)" : "transparent",
                      color: country === c.code ? "#1ed760" : "rgba(255,255,255,0.55)" }}>
                    {c.label}
                  </button>
                ))}
                <div style={{ position: "relative" }}>
                  <button onClick={() => setShowCountryPicker(p => !p)} data-testid="button-more-countries"
                    style={{ padding: "7px 14px", borderRadius: 20, border: "1.5px solid", cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all .15s",
                      borderColor: !QUICK_COUNTRIES.find(c => c.code === country) && country !== "global" && country !== "us" && country !== "gb" && country !== "in" ? "#1ed760" : "rgba(255,255,255,0.12)",
                      background: !QUICK_COUNTRIES.find(c => c.code === country) && country !== "global" && country !== "us" && country !== "gb" && country !== "in" ? "rgba(30,215,96,0.15)" : "transparent",
                      color: "rgba(255,255,255,0.55)" }}>
                    🌐 More ▾
                  </button>
                  {showCountryPicker && (
                    <div style={{ position: "absolute", top: 40, left: 0, zIndex: 100, background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 14, padding: 12, width: 240, boxShadow: "0 8px 32px rgba(0,0,0,0.6)" }}>
                      <input autoFocus placeholder="Search countries…" value={countrySearch} onChange={e => setCountrySearch(e.target.value)}
                        style={{ width: "100%", padding: "7px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.06)", color: "#fff", fontSize: 12, fontFamily: "Inter,sans-serif", outline: "none", marginBottom: 8 }} />
                      <div style={{ maxHeight: 220, overflowY: "auto" }}>
                        {filteredCountries.map(c => (
                          <button key={c.code} onClick={() => { setCountry(c.code); setShowCountryPicker(false); setCountrySearch(""); }}
                            style={{ display: "block", width: "100%", textAlign: "left", padding: "8px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontFamily: "Inter,sans-serif",
                              background: country === c.code ? "rgba(30,215,96,0.15)" : "transparent",
                              color: country === c.code ? "#1ed760" : "rgba(255,255,255,0.7)" }}>
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Active country label */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>{currentCountryLabel}</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>· Top 20</span>
                {chartsLoading && <span style={{ fontSize: 11, color: "#1ed760", display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ display: "inline-block", width: 10, height: 10, border: "2px solid rgba(30,215,96,0.3)", borderTopColor: "#1ed760", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  Loading…
                </span>}
              </div>
            </div>

            {/* Error */}
            {chartsError && (
              <div style={{ padding: "20px 24px", borderRadius: 14, background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.2)", marginBottom: 20 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#f87171", margin: "0 0 6px" }}>Charts temporarily unavailable</p>
                <p style={{ fontSize: 12, color: "rgba(248,113,113,0.7)", margin: "0 0 10px" }}>{chartsError}</p>
                <button onClick={() => loadCharts(country)}
                  style={{ padding: "7px 16px", borderRadius: 8, border: "1.5px solid rgba(248,113,113,0.4)", background: "transparent", color: "#f87171", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "Inter,sans-serif" }}>
                  Retry
                </button>
              </div>
            )}

            {/* Skeletons */}
            {chartsLoading && Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} />)}

            {/* Tracks */}
            {!chartsLoading && !chartsError && charts.length > 0 && (
              <div>
                {chartsSource === "shazam" && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, padding: "6px 12px", borderRadius: 8, background: "rgba(255,190,11,0.07)", border: "1px solid rgba(255,190,11,0.15)", width: "fit-content" }}>
                    <span style={{ fontSize: 11 }}>🎵</span>
                    <span style={{ fontSize: 11, color: "rgba(255,190,11,0.8)", fontWeight: 600 }}>Shazam charts · Spotify busy</span>
                  </div>
                )}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {charts.map(track => (
                  <TrackCard key={track.id} track={track} player={player} onPlay={playTrack} onPause={pauseTrack}
                    bookmarked={bookmarkIds.has(track.id)} onBookmark={toggleBookmark} />
                ))}
              </div>
              </div>
            )}

            {!chartsLoading && !chartsError && charts.length === 0 && (
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.35)", textAlign: "center", padding: "40px 0" }}>No chart data available for this region.</p>
            )}
          </div>
        )}

        {/* ── SEARCH TAB ── */}
        {tab === "search" && (
          <div>
            <div style={{ position: "relative", marginBottom: 20 }}>
              <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }}>
                <SearchIcon />
              </div>
              <input ref={searchRef} type="text" value={searchQ} onChange={e => handleSearchInput(e.target.value)}
                placeholder="Search any song, artist or album…"
                style={{ width: "100%", padding: "13px 16px 13px 42px", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 14, fontFamily: "Inter,sans-serif", outline: "none", transition: "border-color 0.15s" }}
                onFocus={e => e.target.style.borderColor = "rgba(30,215,96,0.5)"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                data-testid="input-search" />
              {searching && (
                <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", width: 14, height: 14, border: "2px solid rgba(30,215,96,0.3)", borderTopColor: "#1ed760", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              )}
            </div>

            {!searchQ && (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <p style={{ fontSize: 24, marginBottom: 10 }}>🔍</p>
                <p style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.5)", margin: "0 0 6px" }}>Find any song</p>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>Search by track name, artist, or album</p>
              </div>
            )}

            {searchQ && !searching && searchResults.length === 0 && (
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.35)", textAlign: "center", padding: "40px 0" }}>No results for "{searchQ}"</p>
            )}

            {searchResults.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {searchResults.map(track => (
                  <TrackCard key={track.id} track={track} player={player} onPlay={playTrack} onPause={pauseTrack}
                    bookmarked={bookmarkIds.has(track.id)} onBookmark={toggleBookmark} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SAVED TAB ── */}
        {tab === "saved" && (
          <div>
            {bookmarks.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0" }}>
                <p style={{ fontSize: 24, marginBottom: 10 }}>🔖</p>
                <p style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.5)", margin: "0 0 6px" }}>No saved songs yet</p>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>Tap the bookmark icon on any track to save it here</p>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 16 }}>{bookmarks.length} saved track{bookmarks.length !== 1 ? "s" : ""}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {bookmarks.map(bm => {
                    const track: Track = {
                      id: bm.spotifyId || String(bm.id),
                      rank: 0,
                      title: bm.title,
                      artist: bm.artist,
                      album: bm.album || "",
                      artworkUrl: bm.artworkUrl || "",
                      spotifyUrl: bm.spotifyUrl || "#",
                      previewUrl: bm.previewUrl || "",
                      duration: 0,
                      popularity: 0,
                    };
                    return (
                      <div key={bm.id} style={{ position: "relative" }}>
                        <TrackCard track={track} player={player} onPlay={playTrack} onPause={pauseTrack}
                          bookmarked={true} onBookmark={async () => {
                            await fetch(`/api/spotify/bookmarks/${bm.id}`, { method: "DELETE" });
                            loadBookmarks();
                          }} />
                        {bm.country && (
                          <div style={{ position: "absolute", top: 10, right: 56, fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.3)", letterSpacing: ".4px" }}>
                            {bm.country}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Now Playing Bar ── */}
      {nowPlaying && player && (
        <NowPlayingBar track={nowPlaying} player={player} onPause={pauseTrack} onResume={resumeTrack} />
      )}

      {/* Close country picker on click outside */}
      {showCountryPicker && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99 }} onClick={() => setShowCountryPicker(false)} />
      )}
    </div>
  );
}
