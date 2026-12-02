import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#1ed760", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="120" height="120" viewBox="0 0 28 28"><path d="M5 17c3-8 5 8 7 0s5 8 9 0" stroke="#0e0e0e" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
      </div>
    ),
    size,
  );
}
