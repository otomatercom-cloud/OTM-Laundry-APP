"use client";
import { Icon, PhotoPicker, ShopIcon, Slots } from "@/components/common";
import { useStore } from "@/contexts/AppStore";
import { LAUNDRIES, NOTE_TAGS, SERVICES, SLOTS, SPEEDS } from "@/services/mock-data";
import { estimate } from "@/services/pricing";

export function SpeedTiles() {
  const { s, a } = useStore();
  return (
    <div className="spd" role="radiogroup" aria-label="Delivery speed">
      {SPEEDS.map(sp => (
        <button key={sp.id} role="radio" aria-checked={s.draft.speedId === sp.id} className={s.draft.speedId === sp.id ? "on" : ""} onClick={() => a.setDraft({ speedId: sp.id })}>
          <Icon path={sp.iconPath} /><b>{sp.name}</b><em>{sp.label}</em><small>{sp.mult > 1 ? "+" + Math.round((sp.mult - 1) * 100) + "%" : "Base price"}</small>
        </button>
      ))}
    </div>
  );
}

export function NotesBox() {
  const { s, a } = useStore();
  const d = s.draft;
  const n = d.tags.length + (d.note.trim() ? 1 : 0) + d.photos.length;
  return (
    <details className="nb" open={d.notesOpen} onToggle={e => a.setDraft({ notesOpen: (e.target as HTMLDetailsElement).open })}>
      <summary><b>Notes and existing damage</b><span className="small">{n ? n + " added" : "Optional, helps avoid disputes later"}</span></summary>
      <div className="slots" style={{ marginTop: 10 }}>
        {NOTE_TAGS.map(t => <button key={t} className={`slot ${d.tags.includes(t) ? "on" : ""}`} onClick={() => a.toggleNoteTag(t)}>{t}</button>)}
      </div>
      <textarea aria-label="Notes about your clothes" rows={2} placeholder="e.g. Blue shirt has an ink stain on the collar" value={d.note} onChange={e => a.setDraft({ note: e.target.value })} />
      <PhotoPicker photos={d.photos} onAdd={p => a.mut(x => { x.draft.photos.push(p); x.draft.notesOpen = true; })} onRemove={i => a.mut(x => { x.draft.photos.splice(i, 1); })} />
      <p className="small" style={{ marginTop: 8 }}>The laundry reads this and confirms it before washing.</p>
    </details>
  );
}

export function WeightStepper() {
  const { s, a } = useStore();
  const kg = s.draft.kg;
  return (
    <div className="step">
      <div><b>Estimated weight</b><div className="small">About {Math.ceil(kg / 1.2)} to {Math.ceil(kg * 1.4)} shirts and trousers</div></div>
      <div className="row">
        <button aria-label="Less" onClick={() => a.setDraft({ kg: Math.max(1, kg - 1) })}>−</button>
        <b style={{ minWidth: 42, textAlign: "center" }}>{kg} kg</b>
        <button aria-label="More" onClick={() => a.setDraft({ kg: Math.min(25, kg + 1) })}>+</button>
      </div>
    </div>
  );
}

export function TimeSlots() {
  const { s, a } = useStore();
  return <Slots items={SLOTS.map((t, i) => [i, t] as [number, string])} value={s.draft.slot} onChange={v => a.setDraft({ slot: v })} />;
}

export function LaundryList() {
  const { s, a } = useStore();
  const d = s.draft;
  return <>
    <h3 style={{ margin: "12px 0 8px" }}>Nearby laundries</h3>
    {LAUNDRIES.map(l => (
      <button key={l.id} className={`lau ${d.laundryId === l.id ? "on" : ""}`} onClick={() => a.setDraft({ laundryId: l.id })}>
        <div className="ava"><ShopIcon /></div>
        <div className="g"><b>{l.name}</b>{l.tag && <span className="tag">{l.tag}</span>}<div className="small">★ {l.rating} · {l.distance} · pickup in {l.eta}</div></div>
        <div className="p">₹{estimate(l.id, d.serviceId, d.kg, d.speedId)}</div>
      </button>
    ))}
  </>;
}

export const serviceName = (id: number) => SERVICES[id].name;
