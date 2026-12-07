"use client";
import { useCallback, useEffect, useState } from "react";

/** Resize an uploaded image on a canvas (same limits as the prototype) and return a JPEG data URL. */
export function resizeImage(file: File, maxW: number, quality: number, square = false): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return reject(new Error("Unsupported image type"));
    if (file.size > 10 * 1024 * 1024) return reject(new Error("Image is larger than 10 MB"));
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => {
      const im = new Image();
      im.onerror = () => reject(new Error("Could not read image"));
      im.onload = () => {
        const c = document.createElement("canvas"), g = c.getContext("2d")!;
        if (square) {
          const s = Math.min(im.width, im.height);
          c.width = c.height = 256;
          g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 256, 256);
        } else {
          const k = Math.min(1, maxW / im.width);
          c.width = im.width * k; c.height = im.height * k;
          g.drawImage(im, 0, 0, c.width, c.height);
        }
        resolve(c.toDataURL("image/jpeg", quality));
      };
      im.src = r.result as string;
    };
    r.readAsDataURL(file);
  });
}

/** UI images kept in localStorage in Phase 2 (prototype behaviour). Phase 4 stores them as Odoo attachments. */
export function useStoredImage(key: string) {
  const [val, setVal] = useState<string | null>(null);
  useEffect(() => { try { setVal(localStorage.getItem(key)); } catch {} }, [key]);
  const set = useCallback((v: string | null) => {
    setVal(v);
    try { if (v) localStorage.setItem(key, v); else localStorage.removeItem(key); } catch {}
  }, [key]);
  return [val, set] as const;
}

export function useStoredNumber(key: string, def = 0) {
  const [val, setVal] = useState(def);
  useEffect(() => { try { setVal(+(localStorage.getItem(key) ?? def) || def); } catch {} }, [key, def]);
  const set = useCallback((v: number) => { setVal(v); try { localStorage.setItem(key, String(v)); } catch {} }, [key]);
  return [val, set] as const;
}
