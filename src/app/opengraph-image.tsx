import { ImageResponse } from "next/og";

export const alt = "Frankie: the earnings tracker for pet sitters, dog walkers and cat sitters";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#16201B", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#1E6B47", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="4" r="2" />
              <circle cx="18" cy="8" r="2" />
              <circle cx="20" cy="16" r="2" />
              <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z" />
            </svg>
          </div>
          <div style={{ fontSize: 44, fontWeight: 700 }}>Frankie</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Know what you really earn from pet sitting.</div>
          <div style={{ fontSize: 30, color: "#C9D1CC" }}>Dog sitting, cat sitting and dog walking earnings across Rover, Wag and private clients.</div>
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", padding: "14px 26px", borderRadius: 14, background: "#7FD3A4", color: "#16201B", fontSize: 28, fontWeight: 700 }}>
          Join the waitlist at petfrankie.com
        </div>
      </div>
    ),
    size,
  );
}
