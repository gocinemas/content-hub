import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";

/* ── Constants ── */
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

/* ── Types ── */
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

type Bookmark = {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  artworkUrl: string | null;
  musicUrl: string | null;
  previewUrl: string | null;
  genre: string | null;
  shazamId: string | null;
  identifiedAt: string;
};

type Tab = "identify" | "discover" | "saved";

/* ── Helpers ── */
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
      id: s.id, type: "song",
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
        id: ar.id, type: "artist",
        title: a.name || "Unknown",
        artist: a.genreNames?.[0] || "Artist",
        album: "",
        artworkUrl: makeArtworkUrl(a.artwork?.url || ""),
        musicUrl: a.url || "#",
        previewUrl: "",
        genre: a.genreNames?.[0] || "",
      });
    }
  }
  return results;
}

function parseChartSongs(data: any): Song[] {
  const hits: any[] = data?.tracks?.hits || [];
  return hits.map((h: any) => {
    const t = h.track || {};
    return {
      id: t.key || String(Math.random()),
      type: "song" as const,
      title: t.title || "Unknown",
      artist: t.subtitle || "",
      album: "",
      artworkUrl: t.images?.coverarthq || t.images?.coverart || "",
      musicUrl: t.share?.href || "#",
      previewUrl: t.hub?.actions?.find((a: any) => a.type === "uri")?.uri || "",
      genre: t.genres?.primary || "",
    };
  });
}

function parseRelatedSongs(data: any): Song[] {
  const tracks: any[] = data?.tracks || [];
  return tracks.slice(0, 6).map((t: any) => ({
    id: t.key || String(Math.random()),
    type: "song" as const,
    title: t.title || "Unknown",
    artist: t.subtitle || "",
    album: "",
    artworkUrl: t.images?.coverarthq || t.images?.coverart || "",
    musicUrl: t.share?.href || "#",
    previewUrl: t.hub?.actions?.find((a: any) => a.type === "uri")?.uri || "",
    genre: t.genres?.primary || "",
  }));
}

function parseArtistSongs(data: any): Song[] {
  const songs: any[] = data?.data || [];
  return songs.slice(0, 10).map((s: any) => {
    const a = s.attributes || {};
    return {
      id: s.id || String(Math.random()),
      type: "song" as const,
      title: a.name || "Unknown",
      artist: a.artistName || "",
      album: a.albumName || "",
      artworkUrl: makeArtworkUrl(a.artwork?.url || ""),
      musicUrl: a.url || "#",
      previewUrl: a.previews?.[0]?.url || "",
      genre: a.genreNames?.[0] || "",
    };
  });
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
}

function encodeWAV(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buf);
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);   // PCM
  view.setUint16(22, 1, true);   // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);  // 16-bit
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return buf;
}

async function blobToWavBase64(blob: Blob): Promise<string> {
  const arrayBuffer = await blob.arrayBuffer();
  const ctx = new AudioContext({ sampleRate: 44100 });
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const length = decoded.length;
    const mono = new Float32Array(length);
    for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
      const channelData = decoded.getChannelData(ch);
      for (let i = 0; i < length; i++) mono[i] += channelData[i];
    }
    for (let i = 0; i < length; i++) mono[i] /= decoded.numberOfChannels;
    // Shazam expects raw PCM Int16 samples — no WAV/RIFF header
    const pcmBuffer = new ArrayBuffer(length * 2);
    const view = new DataView(pcmBuffer);
    for (let i = 0; i < length; i++) {
      const s = Math.max(-1, Math.min(1, mono[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    const bytes = new Uint8Array(pcmBuffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  } finally {
    ctx.close();
  }
}

/* ── Icons ── */
function PlayIcon() {
  return <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor"><path d="M0 0L11 6.5L0 13V0Z"/></svg>;
}
function PauseIcon() {
  return <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor"><rect x="0" y="0" width="4" height="13"/><rect x="7" y="0" width="4" height="13"/></svg>;
}
function MicIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
      <line x1="12" y1="19" x2="12" y2="23"/>
      <line x1="8" y1="23" x2="16" y2="23"/>
    </svg>
  );
}
function BookmarkIcon({ filled = false }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
  );
}

/* ── Song Card ── */
function SongCard({ song, rank, player, onPlay, onPause, bookmarked, onBookmark, onArtistClick }: {
  song: Song; rank?: number;
  player: { songId: string; playing: boolean; progress: number; duration: number } | null;
  onPlay: (s: Song) => void; onPause: () => void;
  bookmarked?: boolean; onBookmark?: (s: Song) => void;
  onArtistClick?: (artistId: string, artistName: string) => void;
}) {
  const isActive = player?.songId === song.id;
  const isPlaying = isActive && player?.playing;
  const progress = isActive ? (player?.progress || 0) : 0;
  const duration = isActive ? (player?.duration || 0) : 0;
  const hasPreview = !!song.previewUrl;
  function fmt(s: number) {
    if (!s || isNaN(s)) return "0:00";
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  }
  return (
    <div data-testid={`song-card-${song.id}`} style={{
      display: "flex", flexDirection: "column", borderRadius: 14, overflow: "hidden",
      background: isActive ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
      border: `1px solid ${isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}`,
      transition: "all 0.15s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px" }}>
        {rank !== undefined && <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.28)", minWidth: 22, textAlign: "right", flexShrink: 0 }}>{rank}</span>}
        <div style={{ position: "relative", flexShrink: 0 }}>
          {song.artworkUrl ? (
            <img src={song.artworkUrl} alt={song.title} style={{ width: 50, height: 50, borderRadius: song.type === "artist" ? "50%" : 10, objectFit: "cover", display: "block" }} />
          ) : (
            <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 22 }}>{song.type === "artist" ? "🎤" : "🎵"}</span>
            </div>
          )}
          {isPlaying && <div style={{ position: "absolute", inset: -3, borderRadius: song.type === "artist" ? "50%" : 13, border: "2px solid rgba(255,255,255,0.5)", animation: "pulse-ring 1.5s ease-out infinite" }} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {onArtistClick && song.artist ? (
              <button onClick={() => onArtistClick(song.id, song.artist)}
                style={{ background: "none", border: "none", padding: 0, color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 12, fontFamily: "Inter, sans-serif", textDecoration: "underline", textDecorationColor: "rgba(255,255,255,0.2)", transition: "color 0.15s" }}
                onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,0.9)")}
                onMouseOut={e => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}>
                {song.artist}
              </button>
            ) : song.artist}
            {song.album && song.type === "song" ? ` · ${song.album}` : ""}
          </div>
          {song.genre && <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "rgba(255,255,255,0.3)" }}>{song.genre}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {onBookmark && (
            <button onClick={() => onBookmark(song)} title={bookmarked ? "Bookmarked" : "Save to bookmarks"}
              style={{ background: "none", border: "none", cursor: "pointer", color: bookmarked ? "#fff" : "rgba(255,255,255,0.35)", padding: 6, display: "flex", transition: "color 0.15s" }}>
              <BookmarkIcon filled={bookmarked} />
            </button>
          )}
          {hasPreview && (
            <button data-testid={`button-play-${song.id}`}
              onClick={() => isPlaying ? onPause() : onPlay(song)}
              style={{ width: 36, height: 36, borderRadius: "50%", border: "none", cursor: "pointer", background: isPlaying ? "#fff" : "rgba(255,255,255,0.15)", color: isPlaying ? "#000" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}>
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
          )}
          <a href={song.musicUrl} target="_blank" rel="noopener noreferrer" title="Apple Music"
            style={{ color: "rgba(255,255,255,0.3)", display: "flex", transition: "color 0.15s" }}
            onMouseOver={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)")}
            onMouseOut={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </a>
        </div>
      </div>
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

/* ── Now Playing Bar ── */
function NowPlayingBar({ song, player, onPause, onResume }: {
  song: Song; player: any; onPause: () => void; onResume: () => void;
}) {
  const pct = player.duration ? (player.progress / player.duration) * 100 : 0;
  return (
    <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200, background: "rgba(15,15,15,0.95)", backdropFilter: "blur(16px)", borderTop: "1px solid rgba(255,255,255,0.1)", padding: "10px 24px 12px" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.1)" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "#fff", transition: "width 0.5s linear" }} />
      </div>
      <div style={{ maxWidth: 820, margin: "0 auto", display: "flex", alignItems: "center", gap: 14 }}>
        {song.artworkUrl && <img src={song.artworkUrl} alt={song.title} style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }}>{song.artist} · 30s preview</div>
        </div>
        <button onClick={player.playing ? onPause : onResume}
          style={{ width: 38, height: 38, borderRadius: "50%", border: "none", background: "#fff", color: "#000", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {player.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <a href={song.musicUrl} target="_blank" rel="noopener noreferrer"
          style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none", flexShrink: 0, fontWeight: 600 }}>
          Apple Music ↗
        </a>
      </div>
    </div>
  );
}

/* ── Identify Tab ── */
type ListenState = "idle" | "requesting" | "recording" | "identifying" | "result" | "no-match" | "error";

function IdentifyTab({ onBookmark, onRelated, onArtistClick, player, onPlay, onPause, relatedSongs, loadingRelated }: {
  onBookmark: (song: Song) => void;
  onRelated?: (songId: string) => void;
  onArtistClick?: (songId: string, artistName: string) => void;
  player: { songId: string; playing: boolean; progress: number; duration: number } | null;
  onPlay: (s: Song) => void;
  onPause: () => void;
  relatedSongs: Song[];
  loadingRelated: boolean;
}) {
  const [state, setState]       = useState<ListenState>("idle");
  const [countdown, setCountdown] = useState(5);
  const [result, setResult]     = useState<Song | null>(null);
  const [errMsg, setErrMsg]     = useState("");
  const [saved, setSaved]       = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef  = useRef<ReturnType<typeof setInterval>>();

  async function startListening() {
    setSaved(false);
    setResult(null);
    setState("requesting");
    try {
      // Disable all browser audio processing — Shazam needs the raw, unmodified sound
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 44100,
        },
        video: false,
      });
      streamRef.current = stream;
      setState("recording");
      const RECORD_SECS = 5;
      setCountdown(RECORD_SECS);

      // Pick the best supported MIME type for Shazam compatibility
      const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/ogg", "audio/mp4"];
      const mimeType = preferredTypes.find(t => MediaRecorder.isTypeSupported(t)) || "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        setState("identifying");
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          console.log(`[Shazam] blob size: ${blob.size} bytes, type: ${blob.type}`);
          const base64 = await blobToWavBase64(blob);
          console.log(`[Shazam] base64 length: ${base64.length}`);
          const res = await fetch("/api/shazam/detect", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio: base64 }),
          });
          if (!res.ok) {
            if (res.status === 413) {
              setErrMsg("Audio file too large for the server. Please try again.");
            } else {
              setErrMsg(`Server error (${res.status}). Please try again.`);
            }
            setState("error");
            return;
          }
          const data = await res.json();
          if (data.track) {
            const t = data.track;
            const song: Song = {
              id: t.key || "",
              type: "song",
              title: t.title || "Unknown",
              artist: t.subtitle || "",
              album: t.sections?.[0]?.metadata?.find((m: any) => m.title === "Album")?.text || "",
              artworkUrl: t.images?.coverarthq || t.images?.coverart || "",
              musicUrl: t.share?.href || t.hub?.options?.[0]?.actions?.[0]?.uri || "#",
              previewUrl: t.hub?.actions?.find((a: any) => a.type === "uri")?.uri || "",
              genre: t.genres?.primary || "",
            };
            setResult(song);
            setState("result");
            if (song.id) onRelated?.(song.id);
          } else {
            setState("no-match");
          }
        } catch (e: any) {
          setErrMsg(e?.message || "Identification failed. Please try again.");
          setState("error");
        }
      };

      // Collect audio in 250ms chunks for better reliability
      recorder.start(250);

      let remaining = RECORD_SECS;
      timerRef.current = setInterval(() => {
        remaining -= 1;
        setCountdown(remaining);
        if (remaining <= 0) {
          clearInterval(timerRef.current);
          recorder.stop();
        }
      }, 1000);

    } catch (e: any) {
      if (e.name === "NotAllowedError") {
        setErrMsg("Microphone access denied. Please allow microphone access and try again.");
      } else {
        setErrMsg("Could not access microphone.");
      }
      setState("error");
    }
  }

  function reset() {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    setState("idle");
    setResult(null);
    setCountdown(5);
    setSaved(false);
  }

  function handleBookmark() {
    if (result) { onBookmark(result); setSaved(true); }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 20px" }}>
      {/* Idle */}
      {state === "idle" && (
        <>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.45)", marginBottom: 40, textAlign: "center", maxWidth: 340 }}>
            Hold your phone or computer near the speaker and tap Listen — it records 5 seconds to identify the song
          </p>
          <button data-testid="button-listen" onClick={startListening}
            style={{ width: 140, height: 140, borderRadius: "50%", border: "none", background: "linear-gradient(135deg,#1a6fff,#7b2fff)", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "#fff", boxShadow: "0 0 40px rgba(100,100,255,0.3)", transition: "transform 0.15s, box-shadow 0.15s" }}
            onMouseOver={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1.05)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 60px rgba(100,100,255,0.5)"; }}
            onMouseOut={e => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 40px rgba(100,100,255,0.3)"; }}
          >
            <MicIcon size={36} />
            <span style={{ fontSize: 13, fontWeight: 700 }}>Listen</span>
          </button>
        </>
      )}

      {/* Requesting mic permission */}
      {state === "requesting" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
            <MicIcon size={36} />
          </div>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 15 }}>Requesting microphone access…</p>
        </div>
      )}

      {/* Recording */}
      {state === "recording" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ position: "relative", width: 140, height: 140, margin: "0 auto 28px" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "linear-gradient(135deg,#1a6fff,#7b2fff)", animation: "mic-pulse 1s ease-in-out infinite" }} />
            <div style={{ position: "absolute", inset: -12, borderRadius: "50%", border: "2px solid rgba(100,100,255,0.4)", animation: "ring-out 1s ease-out infinite" }} />
            <div style={{ position: "absolute", inset: -24, borderRadius: "50%", border: "2px solid rgba(100,100,255,0.2)", animation: "ring-out 1s ease-out infinite 0.3s" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff" }}>
              <MicIcon size={32} />
              <span style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{countdown}</span>
            </div>
          </div>
          <p style={{ color: "#fff", fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Listening…</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>Hold near the speaker</p>
          <button onClick={reset} style={{ marginTop: 24, background: "none", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 20, color: "rgba(255,255,255,0.5)", padding: "8px 20px", cursor: "pointer", fontSize: 13, fontFamily: "Inter, sans-serif" }}>Cancel</button>
        </div>
      )}

      {/* Identifying */}
      {state === "identifying" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "2px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", animation: "spin 1s linear infinite" }}>
            <span style={{ fontSize: 36 }}>🎵</span>
          </div>
          <p style={{ color: "#fff", fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Identifying…</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>Checking the Shazam database</p>
        </div>
      )}

      {/* No match */}
      {state === "no-match" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🤷</div>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: 18, marginBottom: 8 }}>No match found</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 28, maxWidth: 300 }}>
            Make sure the music is clearly audible and try again
          </p>
          <button onClick={reset} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 24, color: "#fff", padding: "12px 28px", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "Inter, sans-serif" }}>Try Again</button>
        </div>
      )}

      {/* Error */}
      {state === "error" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>⚠️</div>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Something went wrong</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 28, maxWidth: 320 }}>{errMsg}</p>
          <button onClick={reset} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 24, color: "#fff", padding: "12px 28px", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "Inter, sans-serif" }}>Try Again</button>
        </div>
      )}

      {/* Result */}
      {state === "result" && result && (
        <div style={{ width: "100%", maxWidth: 480, textAlign: "center" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>
            ✅ Match Found
          </div>
          {result.artworkUrl && (
            <img src={result.artworkUrl} alt={result.title} style={{ width: 160, height: 160, borderRadius: 20, objectFit: "cover", marginBottom: 20, boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }} />
          )}
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: "0 0 6px", color: "#fff" }}>{result.title}</h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", margin: "0 0 4px" }}>{result.artist}</p>
          {result.album && <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", margin: "0 0 4px" }}>{result.album}</p>}
          {result.genre && <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "rgba(255,255,255,0.3)", margin: "0 0 28px" }}>{result.genre}</p>}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={handleBookmark}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 24, border: "none", background: saved ? "rgba(255,255,255,0.2)" : "#fff", color: saved ? "#fff" : "#000", cursor: saved ? "default" : "pointer", fontWeight: 700, fontSize: 14, fontFamily: "Inter, sans-serif", transition: "all 0.2s" }}>
              <BookmarkIcon filled={saved} />
              {saved ? "Saved!" : "Save to Bookmarks"}
            </button>
            {result.musicUrl && (
              <a href={result.musicUrl} target="_blank" rel="noopener noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 24, border: "1px solid rgba(255,255,255,0.2)", color: "#fff", textDecoration: "none", fontWeight: 600, fontSize: 14 }}>
                Apple Music ↗
              </a>
            )}
          </div>
          <button onClick={reset} style={{ marginTop: 20, background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: 13, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>
            Listen Again
          </button>
        </div>
      )}

      {/* ── Related Songs (shown after identify match) ── */}
      {state === "result" && result && (loadingRelated || relatedSongs.length > 0) && (
        <div style={{ width: "100%", maxWidth: 560, marginTop: 36, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 28 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 14 }}>
            More like this
          </p>
          {loadingRelated ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {relatedSongs.map((song, i) => (
                <SongCard key={song.id + i} song={song} player={player} onPlay={onPlay} onPause={onPause}
                  onArtistClick={onArtistClick} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Chart country options ── */
const CHART_COUNTRIES = [
  { id: "GLOBAL", label: "🌍 Global" },
  { id: "GB",     label: "🇬🇧 UK" },
  { id: "US",     label: "🇺🇸 US" },
];

/* ── Main Page ── */
export default function ShazamPage() {
  const [tab, setTab]                       = useState<Tab>("identify");
  const [query, setQuery]                   = useState("");
  const [searchResults, setSearchResults]   = useState<Song[]>([]);
  const [bookmarks, setBookmarks]           = useState<Bookmark[]>([]);
  const [searching, setSearching]           = useState(false);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [searchError, setSearchError]       = useState("");
  const [hasSearched, setHasSearched]       = useState(false);
  const [suggestions, setSuggestions]       = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  // Charts
  const [chartCountry, setChartCountry]     = useState("GLOBAL");
  const [chartSongs, setChartSongs]         = useState<Song[]>([]);
  const [loadingChart, setLoadingChart]     = useState(false);
  const [chartError, setChartError]         = useState("");
  // Related songs (after identify)
  const [relatedSongs, setRelatedSongs]     = useState<Song[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);
  // Artist panel
  const [artistPanel, setArtistPanel]       = useState<{ name: string; songs: Song[] } | null>(null);
  const [loadingArtist, setLoadingArtist]   = useState(false);

  const [player, setPlayer]                 = useState<{ songId: string; playing: boolean; progress: number; duration: number } | null>(null);
  const [nowPlaying, setNowPlaying]         = useState<Song | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const acTimer  = useRef<ReturnType<typeof setTimeout>>();
  const rafRef   = useRef<number>();

  useEffect(() => {
    if (tab === "discover" && chartSongs.length === 0) fetchCharts(chartCountry);
    if (tab === "saved") fetchBookmarks();
  }, [tab]);

  useEffect(() => {
    if (tab === "discover") fetchCharts(chartCountry);
  }, [chartCountry]);

  useEffect(() => () => {
    audioRef.current?.pause();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  async function fetchBookmarks() {
    setLoadingBookmarks(true);
    const res = await fetch("/api/shazam/bookmarks");
    const data = await res.json();
    setBookmarks(data);
    setLoadingBookmarks(false);
  }

  async function saveBookmark(song: Song) {
    await fetch("/api/shazam/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: song.title, artist: song.artist, album: song.album, artworkUrl: song.artworkUrl, musicUrl: song.musicUrl, previewUrl: song.previewUrl, genre: song.genre, shazamId: song.id }),
    });
    fetchBookmarks();
  }

  async function deleteBookmark(id: number) {
    await fetch(`/api/shazam/bookmarks/${id}`, { method: "DELETE" });
    setBookmarks(b => b.filter(x => x.id !== id));
  }

  function tickProgress() {
    const audio = audioRef.current;
    if (!audio) return;
    setPlayer(p => p ? { ...p, progress: audio.currentTime, duration: audio.duration || 0 } : p);
    rafRef.current = requestAnimationFrame(tickProgress);
  }

  const playTrack = useCallback((song: Song) => {
    if (!song.previewUrl) return;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ""; }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const audio = new Audio(song.previewUrl);
    audioRef.current = audio;
    setNowPlaying(song);
    setPlayer({ songId: song.id, playing: true, progress: 0, duration: 0 });
    audio.addEventListener("loadedmetadata", () => setPlayer(p => p ? { ...p, duration: audio.duration } : p));
    audio.addEventListener("ended", () => { setPlayer(p => p ? { ...p, playing: false, progress: 0 } : p); if (rafRef.current) cancelAnimationFrame(rafRef.current); });
    audio.play().then(() => { rafRef.current = requestAnimationFrame(tickProgress); }).catch(() => {});
  }, []);

  const pauseTrack = useCallback(() => {
    audioRef.current?.pause();
    setPlayer(p => p ? { ...p, playing: false } : p);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const resumeTrack = useCallback(() => {
    audioRef.current?.play().then(() => { setPlayer(p => p ? { ...p, playing: true } : p); rafRef.current = requestAnimationFrame(tickProgress); }).catch(() => {});
  }, []);

  async function fetchCharts(country: string) {
    setLoadingChart(true); setChartError("");
    try {
      const res = await fetch(`/api/shazam/charts?country=${country}`);
      const data = await res.json();
      const songs = parseChartSongs(data);
      setChartSongs(songs.length > 0 ? songs : parseSongs(data));
    } catch { setChartError("Could not load charts."); }
    finally { setLoadingChart(false); }
  }

  async function fetchRelated(songId: string) {
    setRelatedSongs([]); setLoadingRelated(true);
    try {
      const res = await fetch(`/api/shazam/related?id=${encodeURIComponent(songId)}`);
      const data = await res.json();
      const songs = parseRelatedSongs(data);
      setRelatedSongs(songs.length > 0 ? songs : parseSongs(data).slice(0, 6));
    } catch { /* silent — related is a nice-to-have */ }
    finally { setLoadingRelated(false); }
  }

  async function openArtistPanel(songId: string, artistName: string) {
    setArtistPanel({ name: artistName, songs: [] });
    setLoadingArtist(true);
    try {
      const res = await fetch(`/api/shazam/artist?id=${encodeURIComponent(songId)}`);
      const data = await res.json();
      const songs = parseArtistSongs(data);
      setArtistPanel({ name: artistName, songs: songs.length > 0 ? songs : parseSongs(data).slice(0, 10) });
    } catch { setArtistPanel({ name: artistName, songs: [] }); }
    finally { setLoadingArtist(false); }
  }

  async function fetchAutocomplete(term: string) {
    if (!term.trim()) { setSuggestions([]); return; }
    try {
      const res = await fetch(`/api/shazam/autocomplete?term=${encodeURIComponent(term)}`);
      const data = await res.json();
      const hints: string[] = (data?.hints || []).map((h: any) => h.term || h).filter(Boolean).slice(0, 6);
      setSuggestions(hints);
    } catch { setSuggestions([]); }
  }

  function handleQueryChange(val: string) {
    setQuery(val);
    setShowSuggestions(true);
    clearTimeout(timerRef.current);
    clearTimeout(acTimer.current);
    if (!val.trim()) { setSearchResults([]); setHasSearched(false); setSuggestions([]); return; }
    acTimer.current = setTimeout(() => fetchAutocomplete(val), 200);
    timerRef.current = setTimeout(() => doSearch(val), 400);
  }

  async function doSearch(term: string) {
    setSearching(true); setSearchError(""); setHasSearched(true);
    setSuggestions([]); setShowSuggestions(false);
    try {
      const res = await fetch(`/api/shazam/search?term=${encodeURIComponent(term)}`);
      setSearchResults(parseSongs(await res.json()));
    } catch { setSearchError("Search failed. Please try again."); }
    finally { setSearching(false); }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearTimeout(timerRef.current);
    setSuggestions([]); setShowSuggestions(false);
    if (query.trim()) doSearch(query);
  }

  function pickSuggestion(s: string) {
    setQuery(s); setSuggestions([]); setShowSuggestions(false);
    doSearch(s);
  }

  const bookmarkedIds = new Set(bookmarks.map(b => b.shazamId).filter(Boolean));
  const hasPlayer = !!nowPlaying && !!player;

  const TAB_STYLE = (active: boolean) => ({
    flex: 1, padding: "11px 0", background: "none", border: "none",
    borderBottom: `2px solid ${active ? "#fff" : "transparent"}`,
    color: active ? "#fff" : "rgba(255,255,255,0.4)",
    fontWeight: active ? 700 : 500, fontSize: 14, cursor: "pointer",
    fontFamily: "Inter, sans-serif", transition: "color 0.15s",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f0f", fontFamily: "Inter, sans-serif", color: "#fff" }}>
      {/* Header */}
      <div style={{ padding: "18px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: 14 }}>
        <Link href="/" style={{ color: "rgba(255,255,255,0.4)", textDecoration: "none", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Home
        </Link>
        <span style={{ color: "rgba(255,255,255,0.15)" }}>·</span>
        <span style={{ fontSize: 15, fontWeight: 700 }}>🎵 Shazam Explorer</span>
        <Link href="/spotify" style={{ marginLeft: "auto", fontSize: 12, color: "rgba(255,255,255,0.35)", textDecoration: "none", display: "flex", alignItems: "center", gap: 5, fontWeight: 600 }}
          onMouseOver={(e: any) => e.currentTarget.style.color = "#1ed760"}
          onMouseOut={(e: any) => e.currentTarget.style.color = "rgba(255,255,255,0.35)"}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
          Spotify Charts
        </Link>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: `0 20px ${hasPlayer ? "120px" : "60px"}` }}>
        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.08)", marginBottom: 0 }}>
          <button style={TAB_STYLE(tab === "identify")} onClick={() => setTab("identify")} data-testid="tab-identify">🎤 Identify</button>
          <button style={TAB_STYLE(tab === "discover")} onClick={() => setTab("discover")} data-testid="tab-discover">🔍 Discover</button>
          <button style={TAB_STYLE(tab === "saved")} onClick={() => setTab("saved")} data-testid="tab-saved">🔖 Saved {bookmarks.length > 0 ? `(${bookmarks.length})` : ""}</button>
        </div>

        {/* ── Identify Tab ── */}
        {tab === "identify" && (
          <IdentifyTab
            onBookmark={saveBookmark}
            onRelated={fetchRelated}
            onArtistClick={openArtistPanel}
            player={player}
            onPlay={playTrack}
            onPause={pauseTrack}
            relatedSongs={relatedSongs}
            loadingRelated={loadingRelated}
          />
        )}

        {/* ── Discover Tab ── */}
        {tab === "discover" && (
          <div style={{ paddingTop: 28 }}>

            {/* Search bar with autocomplete */}
            <form onSubmit={handleSubmit} style={{ marginBottom: 28 }}>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
                  {searching ? (
                    <div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.15)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  )}
                </div>
                <input data-testid="input-shazam-search" value={query} onChange={e => handleQueryChange(e.target.value)}
                  placeholder="Search songs, artists, albums…"
                  style={{ width: "100%", boxSizing: "border-box", padding: "15px 15px 15px 50px", fontSize: 15, fontFamily: "Inter, sans-serif", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.11)", borderRadius: query.trim() && showSuggestions && suggestions.length > 0 ? "16px 16px 0 0" : 16, color: "#fff", outline: "none" }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                />
                {query && <button type="button" onClick={() => { setQuery(""); setSearchResults([]); setHasSearched(false); setSuggestions([]); }} style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4 }}>×</button>}

                {/* Autocomplete dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.15)", borderTop: "none", borderRadius: "0 0 16px 16px", overflow: "hidden", zIndex: 100 }}>
                    {suggestions.map((s, i) => (
                      <button key={i} onMouseDown={() => pickSuggestion(s)}
                        style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 18px", background: "none", border: "none", color: "rgba(255,255,255,0.75)", fontSize: 14, fontFamily: "Inter, sans-serif", cursor: "pointer", transition: "background 0.1s" }}
                        onMouseOver={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
                        onMouseOut={e => (e.currentTarget.style.background = "none")}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" style={{ marginRight: 10 }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </form>

            {/* Search results */}
            {query.trim() && (
              <div style={{ marginBottom: 36 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", margin: 0 }}>
                    {searching ? "Searching…" : `Results for "${query}"`}
                  </p>
                  {!searching && (
                    <button data-testid="button-clear-discover"
                      onClick={() => { setQuery(""); setSearchResults([]); setHasSearched(false); }}
                      style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.13)", borderRadius: 20, padding: "4px 13px", fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.45)", cursor: "pointer", fontFamily: "Inter, sans-serif" }}>
                      ✕ Clear
                    </button>
                  )}
                </div>
                {searchError && <p style={{ color: "#f87171", fontSize: 14 }}>{searchError}</p>}
                {!searching && hasSearched && searchResults.length === 0 && !searchError && <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 14 }}>No results — try a different search.</p>}
                {searching ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {searchResults.map((song, i) => (
                      <SongCard key={song.id + i} song={song} rank={i + 1} player={player} onPlay={playTrack} onPause={pauseTrack}
                        bookmarked={bookmarkedIds.has(song.id)} onBookmark={saveBookmark} onArtistClick={openArtistPanel} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Charts (shown when no search query) */}
            {!query.trim() && (
              <>
                {/* Country tabs */}
                <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                  {CHART_COUNTRIES.map(c => (
                    <button key={c.id} onClick={() => setChartCountry(c.id)} data-testid={`chart-${c.id.toLowerCase()}`}
                      style={{ padding: "7px 16px", borderRadius: 20, fontSize: 13, fontWeight: 600, border: "1.5px solid", cursor: "pointer", transition: "all 0.15s", fontFamily: "Inter, sans-serif",
                        borderColor: chartCountry === c.id ? "#fff" : "rgba(255,255,255,0.12)",
                        background: chartCountry === c.id ? "rgba(255,255,255,0.12)" : "transparent",
                        color: chartCountry === c.id ? "#fff" : "rgba(255,255,255,0.45)",
                      }}>
                      {c.label}
                    </button>
                  ))}
                </div>

                <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 14 }}>
                  Top 20 · {CHART_COUNTRIES.find(c => c.id === chartCountry)?.label}
                </p>
                {chartError && <p style={{ color: "#f87171", fontSize: 14 }}>{chartError}</p>}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {loadingChart ? Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />) :
                    chartSongs.map((song, i) => (
                      <SongCard key={song.id + i} song={song} rank={i + 1} player={player} onPlay={playTrack} onPause={pauseTrack}
                        bookmarked={bookmarkedIds.has(song.id)} onBookmark={saveBookmark} onArtistClick={openArtistPanel} />
                    ))
                  }
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Saved Tab ── */}
        {tab === "saved" && (
          <div style={{ paddingTop: 28 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 18 }}>
              Saved Songs
            </p>
            {loadingBookmarks && Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
            {!loadingBookmarks && bookmarks.length === 0 && (
              <div style={{ textAlign: "center", padding: "48px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔖</div>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 15 }}>No saved songs yet</p>
                <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>Use Identify to recognise songs, then save them here</p>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {bookmarks.map((b, i) => {
                const bSong: Song = { id: b.shazamId || String(b.id), type: "song", title: b.title, artist: b.artist, album: b.album || "", artworkUrl: b.artworkUrl || "", musicUrl: b.musicUrl || "#", previewUrl: b.previewUrl || "", genre: b.genre || "" };
                const isActive = player?.songId === bSong.id;
                const isPlaying = isActive && player?.playing;
                const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(b.title + " " + b.artist)}`;
                return (
                  <div key={b.id} data-testid={`bookmark-${b.id}`} style={{ display: "flex", flexDirection: "column", borderRadius: 14, background: isActive ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)", border: `1px solid ${isActive ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)"}`, transition: "all 0.15s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.28)", minWidth: 22, textAlign: "right", flexShrink: 0 }}>{i + 1}</span>
                      {b.artworkUrl ? (
                        <img src={b.artworkUrl} alt={b.title} style={{ width: 50, height: 50, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: 50, height: 50, borderRadius: 10, background: "rgba(255,255,255,0.1)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🎵</div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.title}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.artist}{b.album ? ` · ${b.album}` : ""}</div>
                        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.25)" }}>
                          {new Date(b.identifiedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        {/* Play / Pause preview */}
                        {b.previewUrl && (
                          <button data-testid={`button-play-bookmark-${b.id}`}
                            onClick={() => isPlaying ? pauseTrack() : playTrack(bSong)}
                            title={isPlaying ? "Pause" : "Play 30s preview"}
                            style={{ width: 34, height: 34, borderRadius: "50%", border: "none", cursor: "pointer", background: isPlaying ? "#fff" : "rgba(255,255,255,0.14)", color: isPlaying ? "#000" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}>
                            {isPlaying ? <PauseIcon /> : <PlayIcon />}
                          </button>
                        )}
                        {/* Spotify search */}
                        <a href={spotifyUrl} target="_blank" rel="noopener noreferrer"
                          data-testid={`link-spotify-${b.id}`}
                          title="Search on Spotify / Add to playlist"
                          style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(29,185,84,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s" }}
                          onMouseOver={e => ((e.currentTarget as HTMLElement).style.background = "rgba(29,185,84,0.35)")}
                          onMouseOut={e => ((e.currentTarget as HTMLElement).style.background = "rgba(29,185,84,0.15)")}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="#1DB954"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
                        </a>
                        {/* Apple Music */}
                        {b.musicUrl && <a href={b.musicUrl} target="_blank" rel="noopener noreferrer" title="Apple Music" style={{ color: "rgba(255,255,255,0.3)", display: "flex", transition: "color 0.15s" }} onMouseOver={e => ((e.currentTarget as HTMLElement).style.color = "#fff")} onMouseOut={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)")}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </a>}
                        <button onClick={() => deleteBookmark(b.id)} title="Remove" style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.25)", padding: 4, fontSize: 16, lineHeight: 1, transition: "color 0.15s" }} onMouseOver={e => ((e.currentTarget as HTMLElement).style.color = "#f87171")} onMouseOut={e => ((e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.25)")}>×</button>
                      </div>
                    </div>
                    {/* Progress bar when playing */}
                    {isActive && player && player.duration > 0 && (
                      <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", minWidth: 30 }}>
                          {`${Math.floor(player.progress / 60)}:${Math.floor(player.progress % 60).toString().padStart(2, "0")}`}
                        </span>
                        <div style={{ flex: 1, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${(player.progress / player.duration) * 100}%`, background: "#1DB954", borderRadius: 2, transition: "width 0.5s linear" }} />
                        </div>
                        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", minWidth: 30, textAlign: "right" }}>
                          {`${Math.floor(player.duration / 60)}:${Math.floor(player.duration % 60).toString().padStart(2, "0")}`}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Now Playing bar */}
      {hasPlayer && nowPlaying && (
        <NowPlayingBar song={nowPlaying} player={player!} onPause={pauseTrack} onResume={resumeTrack} />
      )}

      {/* ── Artist Panel overlay ── */}
      {artistPanel && (
        <div style={{ position: "fixed", inset: 0, zIndex: 300, display: "flex", justifyContent: "flex-end" }}
          onClick={e => { if (e.target === e.currentTarget) setArtistPanel(null); }}>
          <div style={{ width: "100%", maxWidth: 420, background: "#111", borderLeft: "1px solid rgba(255,255,255,0.1)", display: "flex", flexDirection: "column", overflowY: "auto", animation: "slide-in-right 0.25s ease" }}>
            {/* Panel header */}
            <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 14, position: "sticky", top: 0, background: "#111", zIndex: 1 }}>
              <button onClick={() => setArtistPanel(null)}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4, flexShrink: 0 }}>←</button>
              <div>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>Artist</p>
                <p style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 700, color: "#fff" }}>{artistPanel.name}</p>
              </div>
            </div>
            {/* Songs */}
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {loadingArtist ? (
                Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
              ) : artistPanel.songs.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 14, textAlign: "center", paddingTop: 40 }}>No songs found for this artist.</p>
              ) : (
                artistPanel.songs.map((song, i) => (
                  <SongCard key={song.id + i} song={song} rank={i + 1} player={player} onPlay={playTrack} onPause={pauseTrack}
                    bookmarked={bookmarkedIds.has(song.id)} onBookmark={saveBookmark} />
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring { 0% { opacity: 0.8; transform: scale(1); } 100% { opacity: 0; transform: scale(1.3); } }
        @keyframes mic-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
        @keyframes ring-out { 0% { opacity: 0.6; transform: scale(1); } 100% { opacity: 0; transform: scale(1.5); } }
        @keyframes slide-in-right { from { transform: translateX(100%); } to { transform: translateX(0); } }
        ::placeholder { color: rgba(255,255,255,0.28); }
      `}</style>
    </div>
  );
}
