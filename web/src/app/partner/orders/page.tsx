"use client";
import { useState } from "react";
import { JobCard } from "@/components/partner/JobCard";
import { jobCount, jobMatch, liveJobs, type JobFilter } from "@/components/partner/shell";
import { useStore } from "@/contexts/AppStore";

export default function PartnerOrders() {
  const { s } = useStore();
  const [f, setF] = useState<JobFilter>("new");
  const list = liveJobs(s).filter(j => jobMatch(f, j));
  const empty = f === "new" && !s.online ? "You’re offline. Go online to receive new requests." : "Nothing here yet.";
  return <>
    <div className="slots">
      {([["new", "New"], ["active", "In progress"], ["done", "Completed"]] as [JobFilter, string][]).map(([k, n]) =>
        <button key={k} className={`slot ${f === k ? "on" : ""}`} onClick={() => setF(k)}>{n} ({jobCount(s, k)})</button>)}
    </div>
    {list.length && (s.online || f !== "new") ? list.map(j => <JobCard key={j.id} j={j} />) : <div className="empty">{empty}</div>}
  </>;
}
