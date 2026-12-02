import { ImageResponse } from "next/og";

export const alt = "Blendr: let it DJ your playlist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card: black, green mark, the headline and a chapter bar like the player's
export default function Image() {
  const chapters = [18, 9, 20, 8, 26, 4, 15];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0e0e0e", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", color: "#ededed", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: "#1ed760", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="44" height="44" viewBox="0 0 28 28"><path d="M5 17c3-8 5 8 7 0s5 8 9 0" stroke="#0e0e0e" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 700 }}>Blendr</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>Let Blendr DJ it.</div>
          <div style={{ fontSize: 32, color: "#b3b3b3" }}>Add songs. Get one continuous set with real DJ moves between them.</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {chapters.map((w, i) => (
            <div key={i} style={{ flexGrow: w, height: 8, borderRadius: 4, background: i < 2 ? "#ffffff" : "#4a4a4a" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
