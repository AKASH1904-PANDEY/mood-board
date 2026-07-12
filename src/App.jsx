import React, { useState, useRef, useCallback } from "react";

const PIN_COLORS = ["#C9A227", "#3F6C63", "#E4572E", "#8A6FB3"];

function useMoodItems() {
  const [items, setItems] = useState([
    {
      id: "seed-1",
      src: "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=600",
      caption: "morning light, always",
      pin: PIN_COLORS[0],
      tilt: -3,
    },
    {
      id: "seed-2",
      src: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=600",
      caption: "texture over perfection",
      pin: PIN_COLORS[1],
      tilt: 2,
    },
    {
      id: "seed-3",
      src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600",
      caption: "quiet corners",
      pin: PIN_COLORS[2],
      tilt: -1.5,
    },
  ]);

  const addItem = useCallback((src, caption) => {
    setItems((prev) => [
      {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        src,
        caption: caption.trim() || "untitled",
        pin: PIN_COLORS[Math.floor(Math.random() * PIN_COLORS.length)],
        tilt: (Math.random() * 6 - 3).toFixed(1),
      },
      ...prev,
    ]);
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  return { items, addItem, removeItem };
}

function Header({ count }) {
  return (
    <header style={styles.header}>
      <div>
        <p style={styles.eyebrow}>a personal corkboard</p>
        <h1 style={styles.title}>Mood Board</h1>
      </div>
      <div style={styles.countBadge}>
        {count} pinned
      </div>
    </header>
  );
}

function AddPanel({ onAdd }) {
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("that file isn't an image");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setUrl("");
    };
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (val) => {
    setUrl(val);
    setPreview(val ? val : null);
  };

  const handleSubmit = () => {
    const finalSrc = preview || url;
    if (!finalSrc) {
      setError("add an image first — upload a file or paste a link");
      return;
    }
    onAdd(finalSrc, caption);
    setUrl("");
    setCaption("");
    setPreview(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div style={styles.panel}>
      <div style={styles.panelRow}>
        <button
          style={styles.uploadBtn}
          onClick={() => fileRef.current?.click()}
          type="button"
        >
          ⌁ upload image
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          style={{ display: "none" }}
        />
        <span style={styles.orText}>or</span>
        <input
          style={styles.textInput}
          placeholder="paste an image URL"
          value={url}
          onChange={(e) => handleUrlChange(e.target.value)}
        />
      </div>

      <div style={styles.panelRow}>
        <input
          style={{ ...styles.textInput, fontFamily: "'Caveat', cursive", fontSize: 20 }}
          placeholder="write a caption…"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
        <button style={styles.pinBtn} onClick={handleSubmit} type="button">
          pin it
        </button>
      </div>

      {error && <p style={styles.errorText}>{error}</p>}

      {preview && (
        <div style={styles.previewRow}>
          <img src={preview} alt="preview" style={styles.previewImg} />
          <span style={styles.previewLabel}>ready to pin</span>
        </div>
      )}
    </div>
  );
}

function Card({ item, onRemove }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{
        ...styles.card,
        transform: `rotate(${item.tilt}deg)`,
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ ...styles.pin, background: item.pin }} />
      <img src={item.src} alt={item.caption} style={styles.cardImg} />
      <p style={styles.caption}>{item.caption}</p>

      {hover && (
        <button
          style={styles.removeBtn}
          onClick={() => onRemove(item.id)}
          type="button"
          aria-label="unpin"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function MasonryGrid({ items, onRemove }) {
  if (items.length === 0) {
    return (
      <div style={styles.empty}>
        <p style={styles.emptyText}>the board is bare — pin your first image above</p>
      </div>
    );
  }
  return (
    <div style={styles.grid}>
      {items.map((item) => (
        <Card key={item.id} item={item} onRemove={onRemove} />
      ))}
    </div>
  );
}

export default function App() {
  const { items, addItem, removeItem } = useMoodItems();

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600&family=Caveat:wght@600&display=swap');
        * { box-sizing: border-box; }
        ::selection { background: #C9A227; color: #1C1B1A; }
        input::placeholder { color: #9C9690; }
      `}</style>
      <Header count={items.length} />
      <AddPanel onAdd={addItem} />
      <MasonryGrid items={items} onRemove={removeItem} />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#1C1B1A",
    backgroundImage:
      "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.035) 1px, transparent 0)",
    backgroundSize: "22px 22px",
    padding: "40px 32px 80px",
    fontFamily: "'Inter', sans-serif",
    color: "#FAF6EE",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    maxWidth: 1100,
    margin: "0 auto 28px",
    borderBottom: "1px solid rgba(250,246,238,0.12)",
    paddingBottom: 20,
  },
  eyebrow: {
    margin: 0,
    fontSize: 12,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#C9A227",
    fontWeight: 600,
  },
  title: {
    margin: "6px 0 0",
    fontFamily: "'Fraunces', serif",
    fontSize: 40,
    fontWeight: 600,
    color: "#FAF6EE",
  },
  countBadge: {
    fontSize: 13,
    color: "#9C9690",
    border: "1px solid rgba(250,246,238,0.18)",
    borderRadius: 999,
    padding: "6px 14px",
  },
  panel: {
    maxWidth: 1100,
    margin: "0 auto 44px",
    background: "#242220",
    border: "1px solid rgba(250,246,238,0.1)",
    borderRadius: 14,
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  panelRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  },
  uploadBtn: {
    background: "#3F6C63",
    color: "#FAF6EE",
    border: "none",
    borderRadius: 8,
    padding: "10px 16px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  orText: { color: "#77716B", fontSize: 13 },
  textInput: {
    flex: 1,
    minWidth: 180,
    background: "#1C1B1A",
    border: "1px solid rgba(250,246,238,0.14)",
    borderRadius: 8,
    padding: "10px 14px",
    color: "#FAF6EE",
    fontSize: 14,
    outline: "none",
  },
  pinBtn: {
    background: "#C9A227",
    color: "#1C1B1A",
    border: "none",
    borderRadius: 8,
    padding: "10px 20px",
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  errorText: { color: "#E4572E", fontSize: 13, margin: 0 },
  previewRow: { display: "flex", alignItems: "center", gap: 10 },
  previewImg: {
    width: 44,
    height: 44,
    objectFit: "cover",
    borderRadius: 6,
    border: "1px solid rgba(250,246,238,0.2)",
  },
  previewLabel: { fontSize: 12, color: "#9C9690" },
  grid: {
    maxWidth: 1100,
    margin: "0 auto",
    columnCount: 4,
    columnGap: 20,
  },
  card: {
    position: "relative",
    background: "#FAF6EE",
    borderRadius: 4,
    padding: "10px 10px 16px",
    marginBottom: 20,
    breakInside: "avoid",
    boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
    display: "inline-block",
    width: "100%",
  },
  pin: {
    position: "absolute",
    top: -8,
    left: "50%",
    transform: "translateX(-50%)",
    width: 14,
    height: 14,
    borderRadius: "50%",
    boxShadow: "0 2px 4px rgba(0,0,0,0.4)",
  },
  cardImg: {
    width: "100%",
    display: "block",
    borderRadius: 2,
  },
  caption: {
    margin: "10px 2px 0",
    fontFamily: "'Caveat', cursive",
    fontSize: 20,
    color: "#2A2724",
    lineHeight: 1.2,
  },
  removeBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: "50%",
    border: "none",
    background: "rgba(28,27,26,0.75)",
    color: "#FAF6EE",
    fontSize: 12,
    cursor: "pointer",
    lineHeight: "24px",
    padding: 0,
  },
  empty: {
    maxWidth: 1100,
    margin: "60px auto",
    textAlign: "center",
  },
  emptyText: { color: "#77716B", fontSize: 15 },
};
