import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  assignIO, AuditRecord, closeFir, FIRRecord, listAudit, listComplaints, listFirs, listStations,
  listUsers, listInvestigators, registerComplaint, rejectComplaint, startComplaintReview, startInvestigation,
  submitFirForReview, returnFirToInvestigation, ComplaintRecord, StationRecord, UserRecord,
  createAdminUser, updateAdminUser, createPoliceStation,
} from "../services/complaints";

const ROLE_META: Record<string, { title: string; tag: string; intro: string }> = {
  citizen: { title: "Citizen Services", tag: "PUBLIC PORTAL", intro: "Submit complaints and follow the progress of your reported incidents." },
  police_officer: { title: "Station Operations", tag: "STATION DESK", intro: "Review incoming complaints, register FIRs and verify citizen registrations." },
  investigating_officer: { title: "Investigation Workspace", tag: "CASE MANAGEMENT", intro: "Work on FIRs assigned to you and submit completed investigations for review." },
  supervisory_officer: { title: "Supervisory Command", tag: "SUPERVISION", intro: "Review complaints, assign investigating officers and oversee FIR progress." },
  audit_review_officer: { title: "Audit & Integrity", tag: "AUDIT ACCESS", intro: "Inspect FIR records and their append-only application audit history." },
  admin: { title: "System Administration", tag: "ADMINISTRATION", intro: "Monitor registered users, roles and active police stations." },
};
const pretty = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (m: string) => m.toUpperCase());
const date = (value: string) => new Date(value).toLocaleString();

export function DashboardPage() {
  const { auth } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [firs, setFirs] = useState<FIRRecord[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [stations, setStations] = useState<StationRecord[]>([]);
  const [audit, setAudit] = useState<AuditRecord[]>([]);
  const [auditFor, setAuditFor] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [ioSelection, setIoSelection] = useState<Record<string, string>>({});
  const [newUser, setNewUser] = useState({ full_name: "", username: "", email: "", password: "", role: "police_officer" });
  const [newStation, setNewStation] = useState({ name: "", location: "" });

  const load = useCallback(async () => {
    if (!auth) return;
    setLoading(true); setError("");
    try {
      if (auth.role === "citizen") {
        const [c, f] = await Promise.all([listComplaints(), listFirs()]); setComplaints(c); setFirs(f);
      } else if (auth.role === "police_officer") {
        const [c, f] = await Promise.all([listComplaints(), listFirs()]); setComplaints(c); setFirs(f);
      } else if (auth.role === "investigating_officer" || auth.role === "audit_review_officer") {
        setFirs(await listFirs());
      } else if (auth.role === "supervisory_officer") {
        const [c, f, u] = await Promise.all([listComplaints(), listFirs(), listInvestigators()]); setComplaints(c); setFirs(f); setUsers(u);
      } else if (auth.role === "admin") {
        const [u, s] = await Promise.all([listUsers(), listStations()]); setUsers(u); setStations(s);
      }
    } catch (e) {
      const detail = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || "Could not load dashboard data. Confirm the API is running and your account has permission.");
    } finally { setLoading(false); }
  }, [auth]);
  useEffect(() => { void load(); }, [load]);

  const meta = auth ? (ROLE_META[auth.role] ?? ROLE_META.citizen) : ROLE_META.citizen;
  const filteredComplaints = useMemo(() => complaints.filter(x => `${x.reference_number} ${x.crime_category} ${x.complainant_name} ${x.status}`.toLowerCase().includes(search.toLowerCase())), [complaints, search]);
  const filteredFirs = useMemo(() => firs.filter(x => `${x.fir_number} ${x.crime_category} ${x.status} ${x.assigned_io_name ?? ""}`.toLowerCase().includes(search.toLowerCase())), [firs, search]);
  if (!auth) return null;

  async function runAction(key: string, action: () => Promise<unknown>, success: string) {
    setBusy(key); setError(""); setNotice("");
    try { await action(); setNotice(success); await load(); }
    catch (e) { const detail = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail; setError(detail || "The action failed. Please check the record status and try again."); }
    finally { setBusy(""); }
  }
  async function showAudit(id: string) {
    setAuditFor(id); setAudit([]);
    try { setAudit(await listAudit("fir", id)); }
    catch { setError("Audit history is unavailable for this FIR or your role cannot access it."); }
  }
  const statCards = auth.role === "admin"
    ? [{ label: "Total users", value: users.length }, { label: "Active users", value: users.filter(x => x.is_active).length }, { label: "Police stations", value: stations.length }]
    : auth.role === "investigating_officer" || auth.role === "audit_review_officer"
      ? [{ label: "Visible FIRs", value: firs.length }, { label: "Active cases", value: firs.filter(x => x.status !== "closed").length }, { label: "Pending review", value: firs.filter(x => x.status === "pending_review").length }]
      : [{ label: "Complaints", value: complaints.length }, { label: "FIR records", value: firs.length }, { label: "Open / active FIRs", value: firs.filter(x => x.status !== "closed").length }];

  return <div className="space-y-6">
    <section className="relative isolate overflow-hidden rounded-[26px] bg-[#0b2923] px-6 py-8 text-white shadow-soft sm:px-9 sm:py-9">
      <div className="absolute -right-14 -top-24 -z-10 h-72 w-72 rounded-full border border-white/[0.08]"/><div className="absolute -right-2 -top-12 -z-10 h-52 w-52 rounded-full border border-[#c6ad76]/20"/>
      <p className="eyebrow text-[#d4c18e]">{meta.tag}</p><h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Welcome back, {auth.fullName.split(" ")[0]}.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#c4d2ca]">{meta.intro}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {(auth.role === "citizen" || auth.role === "police_officer") && <Link to="/complaints/new" className="rounded-xl bg-[#c4ad78] px-5 py-3 text-sm font-bold text-[#172b23] hover:bg-[#d4c18e]">{auth.role === "citizen" ? "File a complaint" : "Register walk-in complaint"} ↗</Link>}
        {(auth.role === "police_officer" || auth.role === "supervisory_officer") && <Link to="/verification" className="rounded-xl border border-white/20 bg-white/[0.07] px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.13]">Citizen verification queue →</Link>}
        <button onClick={() => void load()} className="rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">↻ Refresh data</button>
      </div>
    </section>

    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {statCards.map(s => <div key={s.label} className="panel p-5"><p className="text-xs font-semibold uppercase tracking-wider text-[#78877e]">{s.label}</p><p className="mt-2 text-3xl font-extrabold tabular-nums text-[#17372d]">{loading ? "—" : s.value}</p></div>)}
    </section>

    {(auth.role === "citizen" || auth.role === "police_officer" || auth.role === "supervisory_officer") && <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] p-5 sm:px-6"><div><p className="eyebrow">Complaint management</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">{auth.role === "citizen" ? "My complaints" : "Incoming complaints"}</h2></div><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reference, category..." className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm sm:w-64"/></div>
      {loading ? <p className="p-6 text-sm text-slate-500">Loading complaint records…</p> : filteredComplaints.length === 0 ? <p className="p-6 text-sm text-slate-500">No complaint records found.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-[#f7f9f7] text-[11px] uppercase tracking-wider text-[#718178]"><tr><th className="px-5 py-3">Reference</th><th className="px-5 py-3">Category / complainant</th><th className="px-5 py-3">Submitted</th><th className="px-5 py-3">Status</th>{auth.role !== "citizen" && <th className="px-5 py-3">Actions</th>}</tr></thead><tbody className="divide-y divide-[#edf1ed]">{filteredComplaints.map(c => <tr key={c.complaint_id}><td className="px-5 py-4 font-bold text-[#245744]">{c.reference_number}</td><td className="px-5 py-4"><p className="font-semibold text-[#263c31]">{c.crime_category}</p><p className="mt-1 text-xs text-slate-500">{auth.role === "citizen" ? c.incident_location : c.complainant_name}</p></td><td className="px-5 py-4 text-xs text-slate-500">{date(c.created_at)}</td><td className="px-5 py-4"><span className="rounded-full bg-[#edf3ee] px-3 py-1 text-xs font-semibold text-[#42644f]">{pretty(c.status)}</span>{c.fir_number && <p className="mt-1 text-xs text-slate-500">{c.fir_number}</p>}</td>{auth.role !== "citizen" && <td className="px-5 py-3"><div className="flex flex-wrap gap-2">{c.status === "submitted" && <button disabled={!!busy} onClick={() => void runAction(c.complaint_id, () => startComplaintReview(c.complaint_id), "Complaint moved to under review.")} className="rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50">Start review</button>}{c.status === "under_review" && <><button disabled={!!busy} onClick={() => void runAction(c.complaint_id, () => registerComplaint(c.complaint_id), "FIR successfully registered from complaint.")} className="rounded-lg bg-[#245744] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Register FIR</button><button disabled={!!busy} onClick={() => { const reason = window.prompt("Reason for rejection (required):"); if (reason?.trim()) void runAction(c.complaint_id, () => rejectComplaint(c.complaint_id, reason.trim()), "Complaint rejected."); }} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Reject</button></>}</div></td>}</tr>)}</tbody></table></div>}
    </section>}

    {(auth.role === "citizen" || auth.role === "police_officer" || auth.role === "investigating_officer" || auth.role === "supervisory_officer" || auth.role === "audit_review_officer") && <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] p-5 sm:px-6"><div><p className="eyebrow">Case tracking</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">{auth.role === "investigating_officer" ? "Cases assigned to me" : auth.role === "audit_review_officer" ? "FIR integrity register" : "FIR records"}</h2></div>{!((auth.role === "citizen") || search) && <span className="text-xs text-slate-500">{filteredFirs.length} records</span>}</div>
      {loading ? <p className="p-6 text-sm text-slate-500">Loading FIR records…</p> : filteredFirs.length === 0 ? <p className="p-6 text-sm text-slate-500">No FIR records are currently available to this account.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-[#f7f9f7] text-[11px] uppercase tracking-wider text-[#718178]"><tr><th className="px-5 py-3">FIR number</th><th className="px-5 py-3">Incident</th><th className="px-5 py-3">Assigned officer</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead><tbody className="divide-y divide-[#edf1ed]">{filteredFirs.map(f => <tr key={f.fir_id}><td className="px-5 py-4 font-bold text-[#245744]">{f.fir_number}<p className="mt-1 text-[11px] font-normal text-slate-500">{f.complaint_reference ?? "Complaint"}</p></td><td className="px-5 py-4"><p className="font-semibold text-[#263c31]">{f.crime_category}</p><p className="mt-1 text-xs text-slate-500">{f.incident_location}</p></td><td className="px-5 py-4 text-xs text-slate-600">{f.assigned_io_name || "Not assigned"}</td><td className="px-5 py-4"><span className="rounded-full bg-[#edf3ee] px-3 py-1 text-xs font-semibold text-[#42644f]">{pretty(f.status)}</span></td><td className="px-5 py-3"><div className="flex flex-wrap gap-2">{auth.role === "citizen" && <Link to={`/firs/${f.fir_id}/tracking`} className="rounded-lg border border-[#dce5dd] px-3 py-2 text-xs font-semibold text-[#245744] hover:bg-[#f7f9f7]">Track FIR</Link>}{auth.role === "supervisory_officer" && f.status === "registered" && <><select aria-label={`Assign officer to ${f.fir_number}`} value={ioSelection[f.fir_id] ?? ""} onChange={e => setIoSelection(v => ({...v, [f.fir_id]: e.target.value}))} className="max-w-40 rounded-lg border border-[#dce5dd] px-2 py-2 text-xs"><option value="">Select IO</option>{users.map(u => <option key={u.user_id} value={u.user_id}>{u.full_name}</option>)}</select><button disabled={!ioSelection[f.fir_id] || !!busy} onClick={() => void runAction(f.fir_id, () => assignIO(f.fir_id, ioSelection[f.fir_id]), "Investigating officer assigned.")} className="rounded-lg bg-[#245744] px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Assign</button></>}{auth.role === "investigating_officer" && f.status === "assigned" && <button disabled={!!busy} onClick={() => void runAction(f.fir_id, () => startInvestigation(f.fir_id), "Investigation started.")} className="rounded-lg bg-[#245744] px-3 py-2 text-xs font-semibold text-white">Start</button>}{auth.role === "investigating_officer" && f.status === "investigation_in_progress" && <button disabled={!!busy} onClick={() => void runAction(f.fir_id, () => submitFirForReview(f.fir_id), "FIR submitted for supervisory review.")} className="rounded-lg bg-[#245744] px-3 py-2 text-xs font-semibold text-white">Submit for review</button>}{auth.role === "supervisory_officer" && f.status === "pending_review" && <button disabled={!!busy} onClick={() => void runAction(f.fir_id, () => closeFir(f.fir_id), "FIR closed.")} className="rounded-lg bg-[#245744] px-3 py-2 text-xs font-semibold text-white">Close FIR</button>}{auth.role === "supervisory_officer" && f.status === "pending_review" && <button disabled={!!busy} onClick={() => { const reason = window.prompt("Reason for returning this FIR to investigation:"); if (reason?.trim()) void runAction(f.fir_id, () => returnFirToInvestigation(f.fir_id, reason.trim()), "FIR returned to investigation."); }} className="rounded-lg border border-[#dce5dd] px-3 py-2 text-xs font-semibold">Return to IO</button>}{auth.role === "audit_review_officer" && <button onClick={() => void showAudit(f.fir_id)} className="rounded-lg border border-[#dce5dd] px-3 py-2 text-xs font-semibold">View audit trail</button>}</div></td></tr>)}</tbody></table></div>}
      {auditFor && auth.role === "audit_review_officer" && <div className="border-t border-[#edf1ed] bg-[#fbfcfb] p-5"><div className="flex items-center justify-between"><h3 className="font-bold text-[#17372d]">Audit trail — {firs.find(f => f.fir_id === auditFor)?.fir_number}</h3><button onClick={() => {setAuditFor("");setAudit([]);}} className="text-xs font-semibold text-slate-500">Close</button></div>{audit.length ? <ol className="mt-4 space-y-3">{audit.map(a => <li key={a.event_id} className="border-l-2 border-[#c6ad76] pl-4"><p className="text-sm font-semibold text-[#294638]">{pretty(a.action)}</p><p className="mt-1 text-xs text-slate-500">{date(a.created_at)} · {pretty(a.actor_role)}{a.to_status ? ` · ${pretty(a.to_status)}` : ""}</p>{a.detail && <p className="mt-1 text-xs text-slate-600">{a.detail}</p>}</li>)}</ol> : <p className="mt-3 text-sm text-slate-500">No audit events returned for this FIR.</p>}</div>}
    </section>}

    {auth.role === "admin" && <section className="grid gap-5 lg:grid-cols-2">
      <form className="panel space-y-3 p-5" onSubmit={async e => { e.preventDefault(); await runAction("create-user", () => createAdminUser({ ...newUser, email: newUser.email || undefined }), "Staff account created."); setNewUser({ full_name: "", username: "", email: "", password: "", role: "police_officer" }); }}>
        <div><p className="eyebrow">Access control</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">Create staff account</h2></div>
        <input required minLength={2} value={newUser.full_name} onChange={e => setNewUser(v => ({...v, full_name:e.target.value}))} placeholder="Full name" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <input required minLength={3} value={newUser.username} onChange={e => setNewUser(v => ({...v, username:e.target.value}))} placeholder="Username" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <input type="email" value={newUser.email} onChange={e => setNewUser(v => ({...v, email:e.target.value}))} placeholder="Email (optional)" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <input required minLength={8} type="password" value={newUser.password} onChange={e => setNewUser(v => ({...v, password:e.target.value}))} placeholder="Temporary password (8+ characters)" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <select value={newUser.role} onChange={e => setNewUser(v => ({...v, role:e.target.value}))} className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm"><option value="police_officer">Police Officer</option><option value="investigating_officer">Investigating Officer</option><option value="supervisory_officer">Supervisory Officer</option><option value="audit_review_officer">Audit / Review Officer</option><option value="admin">Administrator</option></select>
        <button disabled={!!busy} className="rounded-lg bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Create account</button>
      </form>
      <form className="panel space-y-3 p-5" onSubmit={async e => { e.preventDefault(); await runAction("create-station", () => createPoliceStation({ name:newStation.name, location:newStation.location || undefined }), "Police station created."); setNewStation({ name:"", location:"" }); }}>
        <div><p className="eyebrow">Station directory</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">Add police station</h2></div>
        <input required minLength={2} value={newStation.name} onChange={e => setNewStation(v => ({...v, name:e.target.value}))} placeholder="Station name" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <input value={newStation.location} onChange={e => setNewStation(v => ({...v, location:e.target.value}))} placeholder="City / location (optional)" className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm" />
        <button disabled={!!busy} className="rounded-lg bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Add station</button>
      </form>
    </section>}

    {auth.role === "admin" && <section className="grid gap-5 lg:grid-cols-2"><div className="panel overflow-hidden"><div className="border-b border-[#edf1ed] p-5"><p className="eyebrow">Access control</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">Registered users</h2></div><div className="max-h-[480px] overflow-auto"><table className="w-full text-left text-sm"><thead className="sticky top-0 bg-[#f7f9f7] text-[11px] uppercase text-[#718178]"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status / action</th></tr></thead><tbody className="divide-y divide-[#edf1ed]">{users.map(u => <tr key={u.user_id}><td className="px-4 py-3"><p className="font-semibold text-[#263c31]">{u.full_name}</p><p className="text-xs text-slate-500">@{u.username}</p></td><td className="px-4 py-3 text-xs">{pretty(u.role)}</td><td className="px-4 py-3"><span className={u.is_active ? "text-xs font-semibold text-emerald-700" : "text-xs font-semibold text-red-700"}>{u.is_active ? "Active" : "Inactive"}</span><button disabled={!!busy || u.user_id === auth.userId} onClick={() => void runAction(u.user_id, () => updateAdminUser(u.user_id, { is_active: !u.is_active }), u.is_active ? "User account deactivated." : "User account activated.")} className="ml-3 text-xs font-semibold text-[#8a703f] disabled:opacity-40">{u.is_active ? "Deactivate" : "Activate"}</button></td></tr>)}</tbody></table></div></div><div className="panel overflow-hidden"><div className="border-b border-[#edf1ed] p-5"><p className="eyebrow">Station directory</p><h2 className="mt-1 text-lg font-bold text-[#17372d]">Active police stations</h2></div><div className="divide-y divide-[#edf1ed]">{stations.map(s => <div key={s.station_id} className="flex items-center justify-between gap-3 p-4"><div><p className="text-sm font-semibold text-[#263c31]">{s.name}</p><p className="text-xs text-slate-500">{s.location || "Location not specified"}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Active</span></div>)}{!stations.length && <p className="p-5 text-sm text-slate-500">No active stations found.</p>}</div><p className="border-t border-[#edf1ed] p-4 text-xs leading-5 text-slate-500">Use the forms above to create staff accounts and stations. Account activation can be controlled from the user list; the signed-in administrator cannot deactivate their own account.</p></div></section>}

    <section className="rounded-2xl border border-[#e8dfc9] bg-[#f8f5ec] p-5"><p className="text-xs font-bold uppercase tracking-[0.13em] text-[#806a3f]">Prototype and integrity notice</p><p className="mt-2 text-xs leading-5 text-[#81775f]">This academic prototype stores case records in the configured database and records application audit events. A live Hyperledger Fabric network, on-chain transaction viewer and evidence-file management are not present in the supplied backend package.</p></section>
  </div>;
}
