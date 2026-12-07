"use client";
import { useState } from "react";
import { PhotoPicker } from "@/components/common";
import { InspectionBody } from "@/components/tracking";
import { hasNotes, useStore } from "@/contexts/AppStore";
import { useStoredImage } from "@/lib/images";
import { INSPECT_RESP, INSPECT_TAGS, SERVICES, SPEEDS, STAGE_ACTION, STAGE_PARTNER } from "@/services/mock-data";
import type { Inspection, Job } from "@/types";

function JobNotes({ j }: { j: Job }) {
  const { a } = useStore();
  if (!hasNotes(j)) return null;
  return (
    <div className="warn"><b>⚠ Customer notes before washing</b>
      {!!j.tags?.length && <div>{j.tags.map(t => <span key={t} className="tagr" style={{ marginLeft: 0 }}>{t}</span>)}</div>}
      {j.note && <p className="small" style={{ marginTop: 6, color: "var(--ink)" }}>“{j.note}”</p>}
      {!!j.photos?.length && <div className="ph">{j.photos.map((p, i) => <span key={i}><img src={p} alt="Customer photo" /></span>)}</div>}
      {j.stage === 0 && !j.notesAck
        ? <button className="ghost" style={{ padding: "6px 0 0" }} onClick={() => a.ackNotes(j.id)}>I have read the notes</button>
        : <div className="small" style={{ marginTop: 4 }}>✓ Noted by the laundry</div>}
    </div>
  );
}

function JobInspection({ j }: { j: Job }) {
  const { a } = useStore();
  const [open, setOpen] = useState(false);
  const [d, setD] = useState<Required<Pick<Inspection, "tags" | "note" | "photos">>>({ tags: [], note: "", photos: [] });
  if (j.insp) {
    const i = j.insp;
    return <div className="insp"><b>{i.clear ? "✓ Checked: no issues found" : "Laundry inspection sent"}</b><InspectionBody i={i} />
      {!i.clear && <div className="small" style={{ marginTop: 4 }}>{INSPECT_RESP[i.resp || 0]}</div>}</div>;
  }
  if (j.stage < 2 || j.stage > 4) return null;
  if (!open) return (
    <div className="row" style={{ gap: 14, margin: "6px 0" }}>
      <button className="ghost" style={{ padding: "4px 0" }} onClick={() => setOpen(true)}>+ Report stain or damage</button>
      <button className="ghost" style={{ padding: "4px 0" }} onClick={() => a.clearInspection(j.id)}>All clear</button>
    </div>
  );
  const tog = (t: string) => setD(x => ({ ...x, tags: x.tags.includes(t) ? x.tags.filter(y => y !== t) : [...x.tags, t] }));
  const can = d.tags.length || d.note.trim() || d.photos.length;
  return (
    <div className="insp"><b>Inspection findings</b>
      <div className="slots" style={{ marginTop: 8 }}>{INSPECT_TAGS.map(t => <button key={t} className={`slot ${d.tags.includes(t) ? "on" : ""}`} onClick={() => tog(t)}>{t}</button>)}</div>
      <textarea aria-label="Inspection note" rows={2} placeholder="Describe where and how big" value={d.note} onChange={e => setD(x => ({ ...x, note: e.target.value }))} />
      <PhotoPicker photos={d.photos} onAdd={p => setD(x => ({ ...x, photos: [...x.photos, p] }))} onRemove={i => setD(x => ({ ...x, photos: x.photos.filter((_, k) => k !== i) }))} />
      <div className="row" style={{ marginTop: 10 }}>
        <button className="mini" disabled={!can} onClick={() => { a.sendInspection(j.id, { tags: d.tags, note: d.note.trim(), photos: d.photos }); setOpen(false); }}>Send to customer</button>
        <button className="ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
}

export function JobCard({ j }: { j: Job }) {
  const { a } = useStore();
  const [avC] = useStoredImage("l24avc");
  const s = SERVICES[j.serviceId];
  const blocked = j.stage === 0 && hasNotes(j) && !j.notesAck;
  return (
    <div className={`job ${j.mine ? "me" : ""}`}>
      <div className="row">
        {j.mine && avC
          ? <div className="ava" style={{ padding: 0, overflow: "hidden" }}><img src={avC} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
          : <div className="ava">{j.customer[0]}</div>}
        <div style={{ flex: 1, minWidth: 0 }}><b>{j.customer}</b>{j.mine && <span className="tag">Your booking</span>}<div className="small">{j.id} · {j.distance} away</div></div>
        <b>₹{j.price}</b>
      </div>
      <div className="small" style={{ margin: "8px 0" }}>{s.icon} {s.name} · {j.kg} kg · {j.slot} · {SPEEDS[j.speedId].name}<br />📍 {j.address}</div>
      <JobNotes j={j} />
      <JobInspection j={j} />
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="status">{STAGE_PARTNER[j.stage]}</span>
        <span>
          {j.stage === 0 && <button className="ghost" onClick={() => a.declineJob(j.id)}>Decline</button>}
          {j.stage >= 0 && j.stage < 5 && <button className="mini" disabled={blocked} onClick={() => a.advanceJob(j.id)}>{STAGE_ACTION[j.stage]}</button>}
        </span>
      </div>
    </div>
  );
}
