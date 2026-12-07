"use client";
import { useRef } from "react";
import { useStore } from "@/contexts/AppStore";
import { PALETTES, useTheme } from "@/contexts/ThemeContext";
import { resizeImage, useStoredImage } from "@/lib/images";

/** Stroke icon, 24×24 viewBox (prototype `icn`/`ic`). `path` is trusted static SVG markup. */
export function Icon({ path, size = 16, join = true }: { path: string; size?: number; join?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"
      strokeLinejoin={join ? "round" : undefined} aria-hidden="true" dangerouslySetInnerHTML={{ __html: path }} />
  );
}

export const SHOP_PATH = '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 0 5 0"/><path d="M5.5 11.5V20h13v-8.5"/><path d="M10 20v-4.5h4V20"/>';
export function ShopIcon() {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SHOP_PATH }} />;
}

export function PaletteDots() {
  const { pal, setPal } = useTheme();
  return (
    <div className="pal" role="radiogroup" aria-label="Colour theme">
      {PALETTES.map(([k, n, a, b]) => (
        <button key={k} role="radio" aria-checked={pal === k} aria-label={`${n} theme`} title={n} className={pal === k ? "on" : ""}
          onClick={() => setPal(k)} style={{ background: `linear-gradient(135deg,${a} 55%,${b} 55%)` }} />
      ))}
    </div>
  );
}

export function ThemeToggle({ className = "tg" }: { className?: string }) {
  const { dark, toggleTheme } = useTheme();
  return <button className={className} onClick={toggleTheme} aria-label="Switch day and night mode">{dark ? "☀️" : "🌙"}</button>;
}

export function Toast() {
  const { s } = useStore();
  return s.toast ? <div className="toast" role="status">{s.toast}</div> : null;
}

/** Profile picture with upload/remove (prototype `pfp`). k = "C" customer, "P" partner. */
export function ProfilePic({ k }: { k: "C" | "P" }) {
  const [img, setImg] = useStoredImage(k === "C" ? "l24avc" : "l24avp");
  const inp = useRef<HTMLInputElement>(null);
  return (
    <span className="pfpw">
      <button className={`pfp pfp${k}`} aria-label="Change profile picture" onClick={() => inp.current?.click()}>
        {img ? <img src={img} alt="Profile picture" /> : k === "C" ? "A" : "B"}
      </button>
      <span className="cam" aria-hidden="true"><Icon path='<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>' /></span>
      {img && <button className="pfx" aria-label="Remove profile picture" onClick={() => setImg(null)}>✕</button>}
      <input ref={inp} type="file" accept="image/*" hidden onChange={async e => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (f) try { setImg(await resizeImage(f, 256, 0.82, true)); } catch {}
      }} />
    </span>
  );
}

/** Up to `max` photos with remove buttons and "+ Photo" (prototype `.ph`). */
export function PhotoPicker({ photos, onAdd, onRemove, max = 3, alt = "Photo" }: { photos: string[]; onAdd: (d: string) => void; onRemove: (i: number) => void; max?: number; alt?: string }) {
  const inp = useRef<HTMLInputElement>(null);
  return (
    <div className="ph">
      {photos.map((p, i) => (
        <span key={i}><img src={p} alt={`${alt} ${i + 1}`} /><button aria-label="Remove photo" onClick={() => onRemove(i)}>✕</button></span>
      ))}
      {photos.length < max && <button className="addph" onClick={() => inp.current?.click()}>+ Photo</button>}
      <input ref={inp} type="file" accept="image/*" hidden onChange={async e => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (f) try { onAdd(await resizeImage(f, 480, 0.7)); } catch {}
      }} />
    </div>
  );
}

export function Slots<T extends string | number>({ items, value, onChange, style }: { items: [T, React.ReactNode][]; value: T; onChange: (v: T) => void; style?: React.CSSProperties }) {
  return (
    <div className="slots" style={style}>
      {items.map(([k, n]) => <button key={String(k)} className={`slot ${value === k ? "on" : ""}`} onClick={() => onChange(k)}>{n}</button>)}
    </div>
  );
}

export function Bar({ pct, h }: { pct: number; h?: number }) {
  return <div className="bar2" style={h ? { marginTop: 4, height: h } : undefined}><i style={{ width: `${pct}%` }} /></div>;
}
