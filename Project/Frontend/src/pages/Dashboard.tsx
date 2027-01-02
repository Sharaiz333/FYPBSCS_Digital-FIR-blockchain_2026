
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  assignIO,
  AuditRecord,
  FIRRecord,
  forwardFirToCourt,
  cancelFir,
  listAudit,
  listComplaints,
  listFirs,
  listStations,
  listUsers,
  listInvestigators,
  registerComplaint,
  rejectComplaint,
  startComplaintReview,
  startInvestigation,
  submitFirForReview,
  returnFirToInvestigation,
  getComplaintDetails,
  ComplaintRecord,
  StationRecord,
  UserRecord,
  createAdminUser,
  updateAdminUser,
  createPoliceStation,
} from "../services/complaints";
import SupervisoryFIREvidenceReview from "../components/SupervisoryFIREvidenceReview";

const ROLE_META: Record<string, { title: string; tag: string; intro: string }> = {
  citizen: {
    title: "Citizen Services",
    tag: "PUBLIC PORTAL",
    intro: "Submit complaints and follow the progress of your reported incidents.",
  },
  police_officer: {
    title: "Station Operations",
    tag: "STATION DESK",
    intro: "Review incoming complaints, register FIRs and verify citizen registrations.",
  },
  investigating_officer: {
    title: "Investigation Workspace",
    tag: "CASE MANAGEMENT",
    intro: "Work on FIRs assigned to you and submit completed investigations for review.",
  },
  supervisory_officer: {
    title: "Supervisory Command",
    tag: "SUPERVISION",
    intro: "Review complaints, assign investigating officers and oversee FIR progress.",
  },
  audit_review_officer: {
    title: "Audit & Integrity",
    tag: "AUDIT ACCESS",
    intro: "Inspect FIR records and their append-only application audit history.",
  },
  admin: {
    title: "System Administration",
    tag: "ADMINISTRATION",
    intro: "Monitor registered users, roles and active police stations.",
  },
};

const pretty = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (m: string) => m.toUpperCase());

const date = (value: string) => new Date(value).toLocaleString();

const PANEL =
  "rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] shadow-[0_8px_30px_rgba(20,50,35,.04)]";
const EYEBROW =
  "text-[10px] font-extrabold uppercase tracking-[.24em] text-[#a1854d]";
const HEADING = "text-lg font-extrabold tracking-tight text-[#18392e]";
const INPUT =
  "w-full rounded-xl border border-[#dfe7e1] bg-[#fbfcf9] px-3.5 py-2.5 text-sm text-[#18352c] outline-none transition placeholder:text-[#9aa79e] focus:border-[#c5a66b] focus:bg-white focus:ring-4 focus:ring-[#c5a66b]/15";
const BTN_PRIMARY =
  "rounded-xl bg-[#123b32] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1b5142] disabled:opacity-40 disabled:hover:translate-y-0";
const BTN_OUTLINE =
  "rounded-xl border border-[#dfe7e1] bg-white px-3.5 py-2 text-xs font-bold text-[#174737] transition hover:bg-[#eff4f0] disabled:opacity-50";
const BTN_DANGER =
  "rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-50";
const BADGE =
  "inline-block rounded-full border border-[#d9e6dc] bg-[#edf4ef] px-3 py-1 text-xs font-bold text-[#174737]";
const THEAD =
  "bg-[#edf3ed] text-[10px] font-extrabold uppercase tracking-[.16em] text-[#6b7d72]";
const CARD_HEAD =
  "flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1ed] p-5 sm:px-6";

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
  const [selectedComplaint, setSelectedComplaint] =
    useState<ComplaintRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [ioSelection, setIoSelection] = useState<Record<string, string>>({});
  const [reviewFirId, setReviewFirId] = useState<string | null>(null);
  const [reviewComments, setReviewComments] = useState<Record<string, string>>({});

  const [newUser, setNewUser] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    role: "police_officer",
  });

  const [newStation, setNewStation] = useState({
    name: "",
    location: "",
  });

  const load = useCallback(async () => {
    if (!auth) return;

    setLoading(true);
    setError("");

    try {
      if (auth.role === "citizen" || auth.role === "police_officer") {
        const [c, f] = await Promise.all([listComplaints(), listFirs()]);
        setComplaints(c);
        setFirs(f);
      } else if (
        auth.role === "investigating_officer" ||
        auth.role === "audit_review_officer"
      ) {
        setFirs(await listFirs());
      } else if (auth.role === "supervisory_officer") {
        const [c, f, u] = await Promise.all([
          listComplaints(),
          listFirs(),
          listInvestigators(),
        ]);

        setComplaints(c);
        setFirs(f);
        setUsers(u);
      } else if (auth.role === "admin") {
        const [u, s] = await Promise.all([listUsers(), listStations()]);
        setUsers(u);
        setStations(s);
      }
    } catch (e) {
      const detail = (e as {
        response?: { data?: { detail?: string } };
      })?.response?.data?.detail;

      setError(
        detail ||
          "Could not load dashboard data. Confirm the API is running and your account has permission."
      );
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    void load();
  }, [load]);

  const meta = auth
    ? ROLE_META[auth.role] ?? ROLE_META.citizen
    : ROLE_META.citizen;

  const filteredComplaints = useMemo(
    () =>
      complaints.filter((x) =>
        `${x.reference_number} ${x.crime_category} ${x.complainant_name} ${x.status}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [complaints, search]
  );

  const filteredFirs = useMemo(
    () =>
      firs.filter((x) =>
        `${x.fir_number} ${x.crime_category} ${x.status} ${x.assigned_io_name ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [firs, search]
  );

  if (!auth) return null;

  async function runAction(
    key: string,
    action: () => Promise<unknown>,
    success: string
  ): Promise<boolean> {
    setBusy(key);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(success);
      await load();
      return true;
    } catch (e) {
      const detail = (e as {
        response?: { data?: { detail?: string } };
      })?.response?.data?.detail;

      setError(
        detail ||
          "The action failed. Please check the record status and try again."
      );

      return false;
    } finally {
      setBusy("");
    }
  }

  async function showAudit(id: string) {
    setAuditFor(id);
    setAudit([]);

    try {
      setAudit(await listAudit("fir", id));
    } catch {
      setError(
        "Audit history is unavailable for this FIR or your role cannot access it."
      );
    }
  }

  async function openComplaintDetails(id: string) {
    setSelectedComplaint(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const details = await getComplaintDetails(id);
      setSelectedComplaint(details);
    } catch (e) {
      const detail = (
        e as { response?: { data?: { detail?: string } } }
      )?.response?.data?.detail;

      setDetailsError(detail || "Unable to load complaint details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  const statCards =
    auth.role === "admin"
      ? [
          { label: "Total users", value: users.length },
          {
            label: "Active users",
            value: users.filter((x) => x.is_active).length,
          },
          { label: "Police stations", value: stations.length },
        ]
      : auth.role === "investigating_officer" ||
          auth.role === "audit_review_officer"
        ? [
            { label: "Visible FIRs", value: firs.length },
            {
              label: "Active cases",
              value: firs.filter(
                (x) =>
                  x.status !== "closed" &&
                  x.status !== "forwarded_to_court" &&
                  x.status !== "cancelled"
              ).length,
            },
            {
              label: "Pending review",
              value: firs.filter((x) => x.status === "pending_review").length,
            },
          ]
        : [
            { label: "Complaints", value: complaints.length },
            { label: "FIR records", value: firs.length },
            {
              label: "Open / active FIRs",
              value: firs.filter(
                (x) =>
                  x.status !== "closed" &&
                  x.status !== "forwarded_to_court" &&
                  x.status !== "cancelled"
              ).length,
            },
          ];

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <section
        className="relative isolate overflow-hidden rounded-[26px] px-6 py-9 text-white shadow-[0_22px_55px_rgba(15,55,42,.16)] sm:px-10 sm:py-11"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(5,28,23,.92) 0%, rgba(7,35,28,.74) 55%, rgba(7,35,28,.42) 100%), url('/images/dashboard-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="pointer-events-none absolute -right-14 -top-24 -z-10 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-12 -z-10 h-52 w-52 rounded-full border border-[#d4bd87]/20" />

        <div className="inline-flex items-center gap-2 rounded-full border border-[#d4bd87]/40 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#e8d6aa] backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#d7bd83]" />
          {meta.tag}
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-4xl">
          Welcome back, {auth.fullName.split(" ")[0]}.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/85">
          {meta.intro}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          {(auth.role === "citizen" || auth.role === "police_officer") && (
            <Link
              to="/complaints/new"
              className="rounded-xl bg-[#d0b477] px-5 py-3 text-sm font-extrabold text-[#17382c] shadow-xl shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#e0c78f]"
            >
              {auth.role === "citizen"
                ? "File a complaint"
                : "Register walk-in complaint"}{" "}
              ↗
            </Link>
          )}

          {(auth.role === "police_officer" ||
            auth.role === "supervisory_officer") && (
            <Link
              to="/verification"
              className="rounded-xl border border-white/30 bg-white/[0.08] px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/[0.16]"
            >
              Citizen verification queue →
            </Link>
          )}

          <button
            onClick={() => void load()}
            className="rounded-xl border border-white/30 bg-white/[0.04] px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10"
          >
            ↻ Refresh data
          </button>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#d1b477] to-transparent" />
      </section>

      {/* Error and success messages */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {notice}
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((s) => (
          <div key={s.label} className={`${PANEL} p-6`}>
            <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#829087]">
              {s.label}
            </p>

            <p className="mt-3 text-4xl font-extrabold tabular-nums text-[#15392e]">
              {loading ? "—" : s.value}
            </p>

            <div className="mt-4 h-[2px] w-10 rounded-full bg-[#c5a66b]" />
          </div>
        ))}
      </section>

      {/* Complaint management */}
      {(auth.role === "citizen" ||
        auth.role === "police_officer" ||
        auth.role === "supervisory_officer") && (
        <section className={`${PANEL} overflow-hidden`}>
          <div className={CARD_HEAD}>
            <div>
              <p className={EYEBROW}>Complaint management</p>
              <h2 className={`mt-1 ${HEADING}`}>
                {auth.role === "citizen"
                  ? "My complaints"
                  : "Incoming complaints"}
              </h2>
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, category..."
              className={`${INPUT} sm:w-64`}
            />
          </div>

          {loading ? (
            <p className="p-6 text-sm text-[#77877d]">
              Loading complaint records…
            </p>
          ) : filteredComplaints.length === 0 ? (
            <p className="p-6 text-sm text-[#77877d]">
              No complaint records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className={THEAD}>
                  <tr>
                    <th className="px-5 py-3">Reference</th>
                    <th className="px-5 py-3">Category / complainant</th>
                    <th className="px-5 py-3">Submitted</th>
                    <th className="px-5 py-3">Status</th>
                    {auth.role !== "citizen" && (
                      <th className="px-5 py-3">Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1ed]">
                  {filteredComplaints.map((c) => (
                    <tr
                      key={c.complaint_id}
                      className="transition hover:bg-[#f7faf6]"
                    >
                      <td className="px-5 py-4 font-extrabold text-[#174737]">
                        {c.reference_number}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-[#18392e]">
                          {c.crime_category}
                        </p>
                        <p className="mt-1 text-xs text-[#7a8980]">
                          {auth.role === "citizen"
                            ? c.incident_location
                            : c.complainant_name}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#7a8980]">
                        {date(c.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <span className={BADGE}>{pretty(c.status)}</span>
                        {c.fir_number && (
                          <p className="mt-1 text-xs text-[#7a8980]">
                            {c.fir_number}
                          </p>
                        )}
                      </td>

                      {auth.role !== "citizen" && (
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={!!busy || detailsLoading}
                              onClick={() =>
                                void openComplaintDetails(c.complaint_id)
                              }
                              className={BTN_OUTLINE}
                            >
                              View details
                            </button>

                            {c.status === "submitted" && (
                              <button
                                disabled={!!busy}
                                onClick={() =>
                                  void runAction(
                                    c.complaint_id,
                                    () => startComplaintReview(c.complaint_id),
                                    "Complaint moved to under review."
                                  )
                                }
                                className={BTN_OUTLINE}
                              >
                                Start review
                              </button>
                            )}

                            {c.status === "under_review" && (
                              <>
                                <button
                                  disabled={!!busy}
                                  onClick={() =>
                                    void runAction(
                                      c.complaint_id,
                                      () => registerComplaint(c.complaint_id),
                                      "FIR successfully registered from complaint."
                                    )
                                  }
                                  className={BTN_PRIMARY}
                                >
                                  Register FIR
                                </button>

                                <button
                                  disabled={!!busy}
                                  onClick={() => {
                                    const reason = window.prompt(
                                      "Reason for rejection (required):"
                                    );

                                    if (reason?.trim()) {
                                      void runAction(
                                        c.complaint_id,
                                        () =>
                                          rejectComplaint(
                                            c.complaint_id,
                                            reason.trim()
                                          ),
                                        "Complaint rejected."
                                      );
                                    }
                                  }}
                                  className={BTN_DANGER}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* FIR management */}
      {(auth.role === "citizen" ||
        auth.role === "police_officer" ||
        auth.role === "investigating_officer" ||
        auth.role === "supervisory_officer" ||
        auth.role === "audit_review_officer") && (
        <section className={`${PANEL} overflow-hidden`}>
          <div className={CARD_HEAD}>
            <div>
              <p className={EYEBROW}>Case tracking</p>
              <h2 className={`mt-1 ${HEADING}`}>
                {auth.role === "investigating_officer"
                  ? "Cases assigned to me"
                  : auth.role === "audit_review_officer"
                    ? "FIR integrity register"
                    : "FIR records"}
              </h2>
            </div>

            {!(auth.role === "citizen" || search) && (
              <span className="text-xs font-semibold text-[#7a8980]">
                {filteredFirs.length} records
              </span>
            )}
          </div>

          {loading ? (
            <p className="p-6 text-sm text-[#77877d]">
              Loading FIR records…
            </p>
          ) : filteredFirs.length === 0 ? (
            <p className="p-6 text-sm text-[#77877d]">
              No FIR records are currently available to this account.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className={THEAD}>
                  <tr>
                    <th className="px-5 py-3">FIR number</th>
                    <th className="px-5 py-3">Incident</th>
                    <th className="px-5 py-3">Assigned officer</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1ed]">
                  {filteredFirs.map((f) => (
                    <tr
                      key={f.fir_id}
                      className="transition hover:bg-[#f7faf6]"
                    >
                      <td className="px-5 py-4 font-extrabold text-[#174737]">
                        {f.fir_number}
                        <p className="mt-1 text-[11px] font-normal text-[#7a8980]">
                          {f.complaint_reference ?? "Complaint"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-bold text-[#18392e]">
                          {f.crime_category}
                        </p>
                        <p className="mt-1 text-xs text-[#7a8980]">
                          {f.incident_location}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#5f7167]">
                        {f.assigned_io_name || "Not assigned"}
                      </td>

                      <td className="px-5 py-4">
                        <span className={BADGE}>{pretty(f.status)}</span>
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-2">
                          {auth.role === "citizen" && (
                            <Link
                              to={`/firs/${f.fir_id}/tracking`}
                              className={BTN_OUTLINE}
                            >
                              Track FIR
                            </Link>
                          )}

                          {auth.role === "investigating_officer" &&
                            f.status === "investigation_in_progress" && (
                              <Link
                                to={`/firs/${f.fir_id}/workspace`}
                                className={BTN_PRIMARY}
                              >
                                Evidence & Activity
                              </Link>
                            )}

                          {/* Assign investigating officer */}
                          {auth.role === "supervisory_officer" &&
                            f.status === "registered" && (
                              <>
                                <select
                                  aria-label={`Assign officer to ${f.fir_number}`}
                                  value={ioSelection[f.fir_id] ?? ""}
                                  onChange={(e) =>
                                    setIoSelection((v) => ({
                                      ...v,
                                      [f.fir_id]: e.target.value,
                                    }))
                                  }
                                  className="max-w-40 rounded-xl border border-[#dfe7e1] bg-[#fbfcf9] px-2 py-2 text-xs text-[#18352c] outline-none focus:border-[#c5a66b]"
                                >
                                  <option value="">Select IO</option>
                                  {users.map((u) => (
                                    <option key={u.user_id} value={u.user_id}>
                                      {u.full_name}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  disabled={!ioSelection[f.fir_id] || !!busy}
                                  onClick={() =>
                                    void runAction(
                                      f.fir_id,
                                      () =>
                                        assignIO(
                                          f.fir_id,
                                          ioSelection[f.fir_id]
                                        ),
                                      "Investigating officer assigned."
                                    )
                                  }
                                  className={BTN_PRIMARY}
                                >
                                  Assign
                                </button>
                              </>
                            )}

                          {/* Start investigation */}
                          {auth.role === "investigating_officer" &&
                            f.status === "assigned" && (
                              <button
                                disabled={!!busy}
                                onClick={() =>
                                  void runAction(
                                    f.fir_id,
                                    () => startInvestigation(f.fir_id),
                                    "Investigation started."
                                  )
                                }
                                className={BTN_PRIMARY}
                              >
                                Start
                              </button>
                            )}

                          {/* Submit investigation for review */}
                          {auth.role === "investigating_officer" &&
                            f.status === "investigation_in_progress" && (
                              <button
                                disabled={!!busy}
                                onClick={() =>
                                  void runAction(
                                    f.fir_id,
                                    () => submitFirForReview(f.fir_id),
                                    "FIR submitted for supervisory review."
                                  )
                                }
                                className={BTN_PRIMARY}
                              >
                                Submit for review
                              </button>
                            )}

                          {/* Open supervisory review */}
                          {auth.role === "supervisory_officer" &&
                            f.status === "pending_review" && (
                              <button
                                disabled={!!busy}
                                onClick={() => {
                                  setReviewFirId(
                                    reviewFirId === f.fir_id ? null : f.fir_id
                                  );
                                  setError("");
                                  setNotice("");
                                }}
                                className={BTN_PRIMARY}
                              >
                                {reviewFirId === f.fir_id
                                  ? "Close Review"
                                  : "Review & Forward to Court"}
                              </button>
                            )}

                          {/* Controlled FIR cancellation */}
                          {auth.role === "supervisory_officer" &&
                            ![
                              "forwarded_to_court",
                              "cancelled",
                              "closed",
                            ].includes(f.status) && (
                              <button
                                type="button"
                                disabled={!!busy}
                                onClick={() => {
                                  const reason = window.prompt(
                                    `Enter the reason for cancelling ${f.fir_number} (minimum 10 characters):`
                                  );

                                  if (reason === null) return;

                                  if (reason.trim().length < 10) {
                                    setError(
                                      "Cancellation reason must contain at least 10 non-space characters."
                                    );
                                    return;
                                  }

                                  void runAction(
                                    f.fir_id,
                                    () => cancelFir(f.fir_id, reason.trim()),
                                    "FIR cancelled. The FIR, evidence and audit history have been retained."
                                  ).then((success) => {
                                    if (success && reviewFirId === f.fir_id) {
                                      setReviewFirId(null);
                                      setReviewComments((previous) => {
                                        const updated = { ...previous };
                                        delete updated[f.fir_id];
                                        return updated;
                                      });
                                    }
                                  });
                                }}
                                className={BTN_DANGER}
                              >
                                Cancel FIR
                              </button>
                            )}

                          {/* Audit history */}
                          {auth.role === "audit_review_officer" && (
                            <button
                              onClick={() => void showAudit(f.fir_id)}
                              className={BTN_OUTLINE}
                            >
                              View audit trail
                            </button>
                          )}
                        </div>

                        {/* Supervisory evidence review */}
                        {auth.role === "supervisory_officer" &&
                          f.status === "pending_review" &&
                          reviewFirId === f.fir_id && (
                            <div className="mt-4 w-full min-w-[280px] max-w-xl rounded-2xl border border-[#dce7dd] bg-[#f7faf6] p-5">
                              <div className="border-b border-[#e3ebe3] pb-3">
                                <p className={EYEBROW}>
                                  Supervisory assessment
                                </p>

                                <h3 className="mt-1 text-base font-extrabold text-[#18392e]">
                                  Review FIR: {f.fir_number}
                                </h3>

                                <p className="mt-1 text-xs text-[#718177]">
                                  Review the investigation before forwarding
                                  the case.
                                </p>
                              </div>

                              <div className="mt-4 space-y-2 text-sm">
                                <p>
                                  <strong>Crime category:</strong>{" "}
                                  {f.crime_category}
                                </p>

                                <p>
                                  <strong>Incident location:</strong>{" "}
                                  {f.incident_location}
                                </p>

                                <p>
                                  <strong>Incident date:</strong>{" "}
                                  {date(f.incident_date)}
                                </p>

                                <p>
                                  <strong>Investigating officer:</strong>{" "}
                                  {f.assigned_io_name || "Not assigned"}
                                </p>

                                <p>
                                  <strong>FIR status:</strong>{" "}
                                  <span className={BADGE}>Pending Review</span>
                                </p>
                              </div>

                              <SupervisoryFIREvidenceReview firId={f.fir_id} />

                              <div className="mt-5">
                                <label
                                  htmlFor={`review-comments-${f.fir_id}`}
                                  className="mb-2 block text-sm font-extrabold text-[#18392e]"
                                >
                                  Supervisory Review Comments
                                  <span className="ml-1 text-red-600">*</span>
                                </label>

                                <textarea
                                  id={`review-comments-${f.fir_id}`}
                                  value={reviewComments[f.fir_id] ?? ""}
                                  onChange={(e) =>
                                    setReviewComments((previous) => ({
                                      ...previous,
                                      [f.fir_id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Enter your assessment of the investigation, evidence and supporting documentation..."
                                  rows={5}
                                  maxLength={2000}
                                  required
                                  className={INPUT}
                                />

                                <div className="mt-1 flex justify-between text-xs text-[#7a8980]">
                                  <span>
                                    Minimum 10 non-space characters required.
                                  </span>
                                  <span>
                                    {(reviewComments[f.fir_id] ?? "").length}
                                    /2000
                                  </span>
                                </div>
                              </div>

                              <div className="mt-5 flex flex-wrap gap-2">
                                {/* Forward FIR to court */}
                                <button
                                  type="button"
                                  disabled={
                                    !!busy ||
                                    (reviewComments[f.fir_id] ?? "").trim()
                                      .length < 10
                                  }
                                  onClick={async () => {
                                    const comments = (
                                      reviewComments[f.fir_id] ?? ""
                                    ).trim();

                                    if (comments.length < 10) {
                                      setError(
                                        "Please enter at least 10 characters of supervisory review comments."
                                      );
                                      return;
                                    }

                                    const success = await runAction(
                                      f.fir_id,
                                      () =>
                                        forwardFirToCourt(
                                          f.fir_id,
                                          comments
                                        ),
                                      "Case successfully forwarded to court. Supervisory review comments have been recorded."
                                    );

                                    if (success) {
                                      setReviewFirId(null);
                                      setReviewComments((previous) => {
                                        const updated = { ...previous };
                                        delete updated[f.fir_id];
                                        return updated;
                                      });
                                    }
                                  }}
                                  className={BTN_PRIMARY}
                                >
                                  Forward Case to Court →
                                </button>

                                {/* Return FIR to investigating officer */}
                                <button
                                  type="button"
                                  disabled={!!busy}
                                  onClick={() => {
                                    const reason = window.prompt(
                                      "Reason for returning this FIR to the Investigating Officer:"
                                    );

                                    if (reason?.trim()) {
                                      void runAction(
                                        f.fir_id,
                                        () =>
                                          returnFirToInvestigation(
                                            f.fir_id,
                                            reason.trim()
                                          ),
                                        "FIR returned to investigation."
                                      ).then((success) => {
                                        if (success) {
                                          setReviewFirId(null);
                                          setReviewComments((previous) => {
                                            const updated = { ...previous };
                                            delete updated[f.fir_id];
                                            return updated;
                                          });
                                        }
                                      });
                                    }
                                  }}
                                  className={BTN_OUTLINE}
                                >
                                  Return to IO
                                </button>
                              </div>
                            </div>
                          )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Audit trail details */}
          {auditFor && auth.role === "audit_review_officer" && (
            <div className="border-t border-[#edf1ed] bg-[#f7faf6] p-5 sm:px-6">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-[#18392e]">
                  Audit trail —{" "}
                  {firs.find((f) => f.fir_id === auditFor)?.fir_number}
                </h3>

                <button
                  onClick={() => {
                    setAuditFor("");
                    setAudit([]);
                  }}
                  className="text-xs font-bold text-[#7a8980] hover:text-[#123b32]"
                >
                  Close
                </button>
              </div>

              {audit.length ? (
                <ol className="mt-4 space-y-3">
                  {audit.map((a) => (
                    <li
                      key={a.event_id}
                      className="border-l-2 border-[#c5a66b] pl-4"
                    >
                      <p className="text-sm font-bold text-[#18392e]">
                        {pretty(a.action)}
                      </p>

                      <p className="mt-1 text-xs text-[#7a8980]">
                        {date(a.created_at)} · {pretty(a.actor_role)}
                        {a.to_status ? ` · ${pretty(a.to_status)}` : ""}
                      </p>

                      {a.detail && (
                        <p className="mt-1 text-xs text-[#5f7167]">
                          {a.detail}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-[#77877d]">
                  No audit events returned for this FIR.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Admin: create users and stations */}
      {auth.role === "admin" && (
        <section className="grid gap-5 lg:grid-cols-2">
          <form
            className={`${PANEL} space-y-3 p-6`}
            onSubmit={async (e) => {
              e.preventDefault();

              const success = await runAction(
                "create-user",
                () =>
                  createAdminUser({
                    ...newUser,
                    email: newUser.email || undefined,
                  }),
                "Staff account created."
              );

              if (success) {
                setNewUser({
                  full_name: "",
                  username: "",
                  email: "",
                  password: "",
                  role: "police_officer",
                });
              }
            }}
          >
            <div>
              <p className={EYEBROW}>Access control</p>
              <h2 className={`mt-1 ${HEADING}`}>Create staff account</h2>
              <div className="mt-3 h-[2px] w-10 rounded-full bg-[#c5a66b]" />
            </div>

            <input
              required
              minLength={2}
              value={newUser.full_name}
              onChange={(e) =>
                setNewUser((v) => ({ ...v, full_name: e.target.value }))
              }
              placeholder="Full name"
              className={INPUT}
            />

            <input
              required
              minLength={3}
              value={newUser.username}
              onChange={(e) =>
                setNewUser((v) => ({ ...v, username: e.target.value }))
              }
              placeholder="Username"
              className={INPUT}
            />

            <input
              type="email"
              value={newUser.email}
              onChange={(e) =>
                setNewUser((v) => ({ ...v, email: e.target.value }))
              }
              placeholder="Email (optional)"
              className={INPUT}
            />

            <input
              required
              minLength={8}
              type="password"
              value={newUser.password}
              onChange={(e) =>
                setNewUser((v) => ({ ...v, password: e.target.value }))
              }
              placeholder="Temporary password (8+ characters)"
              className={INPUT}
            />

            <select
              value={newUser.role}
              onChange={(e) =>
                setNewUser((v) => ({ ...v, role: e.target.value }))
              }
              className={INPUT}
            >
              <option value="police_officer">Police Officer</option>
              <option value="investigating_officer">
                Investigating Officer
              </option>
              <option value="supervisory_officer">Supervisory Officer</option>
              <option value="audit_review_officer">
                Audit / Review Officer
              </option>
              <option value="admin">Administrator</option>
            </select>

            <button
              type="submit"
              disabled={!!busy}
              className={`${BTN_PRIMARY} px-5 py-3 text-sm`}
            >
              Create account
            </button>
          </form>

          <form
            className={`${PANEL} space-y-3 p-6`}
            onSubmit={async (e) => {
              e.preventDefault();

              const success = await runAction(
                "create-station",
                () =>
                  createPoliceStation({
                    name: newStation.name,
                    location: newStation.location || undefined,
                  }),
                "Police station created."
              );

              if (success) {
                setNewStation({ name: "", location: "" });
              }
            }}
          >
            <div>
              <p className={EYEBROW}>Station directory</p>
              <h2 className={`mt-1 ${HEADING}`}>Add police station</h2>
              <div className="mt-3 h-[2px] w-10 rounded-full bg-[#c5a66b]" />
            </div>

            <input
              required
              minLength={2}
              value={newStation.name}
              onChange={(e) =>
                setNewStation((v) => ({ ...v, name: e.target.value }))
              }
              placeholder="Station name"
              className={INPUT}
            />

            <input
              value={newStation.location}
              onChange={(e) =>
                setNewStation((v) => ({ ...v, location: e.target.value }))
              }
              placeholder="City / location (optional)"
              className={INPUT}
            />

            <button
              type="submit"
              disabled={!!busy}
              className={`${BTN_PRIMARY} px-5 py-3 text-sm`}
            >
              Add station
            </button>
          </form>
        </section>
      )}

      {/* Admin: registered users and active stations */}
      {auth.role === "admin" && (
        <section className="grid gap-5 lg:grid-cols-2">
          <div className={`${PANEL} overflow-hidden`}>
            <div className="border-b border-[#edf1ed] p-5 sm:px-6">
              <p className={EYEBROW}>Access control</p>
              <h2 className={`mt-1 ${HEADING}`}>Registered users</h2>
            </div>

            <div className="max-h-[480px] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className={`sticky top-0 ${THEAD}`}>
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status / action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf1ed]">
                  {users.map((u) => (
                    <tr
                      key={u.user_id}
                      className="transition hover:bg-[#f7faf6]"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#18392e]">
                          {u.full_name}
                        </p>
                        <p className="text-xs text-[#7a8980]">
                          @{u.username}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-xs text-[#5f7167]">
                        {pretty(u.role)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={
                            u.is_active
                              ? "text-xs font-bold text-emerald-700"
                              : "text-xs font-bold text-red-700"
                          }
                        >
                          {u.is_active ? "Active" : "Inactive"}
                        </span>

                        <button
                          disabled={!!busy || u.user_id === auth.userId}
                          onClick={() =>
                            void runAction(
                              u.user_id,
                              () =>
                                updateAdminUser(u.user_id, {
                                  is_active: !u.is_active,
                                }),
                              u.is_active
                                ? "User account deactivated."
                                : "User account activated."
                            )
                          }
                          className="ml-3 text-xs font-bold text-[#8a703f] hover:underline disabled:opacity-40"
                        >
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${PANEL} overflow-hidden`}>
            <div className="border-b border-[#edf1ed] p-5 sm:px-6">
              <p className={EYEBROW}>Station directory</p>
              <h2 className={`mt-1 ${HEADING}`}>Active police stations</h2>
            </div>

            <div className="divide-y divide-[#edf1ed]">
              {stations.map((s) => (
                <div
                  key={s.station_id}
                  className="flex items-center justify-between gap-3 p-4 sm:px-6"
                >
                  <div>
                    <p className="text-sm font-bold text-[#18392e]">
                      {s.name}
                    </p>
                    <p className="text-xs text-[#7a8980]">
                      {s.location || "Location not specified"}
                    </p>
                  </div>

                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    Active
                  </span>
                </div>
              ))}

              {!stations.length && (
                <p className="p-5 text-sm text-[#77877d]">
                  No active stations found.
                </p>
              )}
            </div>

            <p className="border-t border-[#edf1ed] p-4 text-xs leading-5 text-[#7a8980] sm:px-6">
              Use the forms above to create staff accounts and stations.
              Account activation can be controlled from the user list; the
              signed-in administrator cannot deactivate their own account.
            </p>
          </div>
        </section>
      )}

      {/* Complaint details modal */}
      {(detailsLoading || detailsError || selectedComplaint) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071b15]/70 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => {
            setSelectedComplaint(null);
            setDetailsError("");
            setDetailsLoading(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="complaint-details-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-[24px] border border-[#e5ebe6] bg-[#fffefa] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#edf1ed] bg-[#f7faf6] px-6 py-5">
              <div>
                <p className={EYEBROW}>Complaint management</p>
                <h2
                  id="complaint-details-title"
                  className="mt-1 text-xl font-extrabold text-[#18392e]"
                >
                  Complaint Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(null);
                  setDetailsError("");
                  setDetailsLoading(false);
                }}
                aria-label="Close complaint details"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfe7e1] bg-white text-lg font-bold text-[#52665a] transition hover:bg-[#edf3ed]"
              >
                ×
              </button>
            </div>

            {/* Modal content */}
            <div className="max-h-[calc(90vh-85px)] overflow-y-auto p-6">
              {detailsLoading && (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#dce7dd] border-t-[#123b32]" />
                  <p className="mt-4 text-sm font-semibold text-[#718177]">
                    Loading complaint details...
                  </p>
                </div>
              )}

              {!detailsLoading && detailsError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700"
                >
                  {detailsError}
                </div>
              )}

              {!detailsLoading && selectedComplaint && (
                <>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce7dd] bg-[#f7faf6] p-4">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#829087]">
                        Reference number
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-[#174737]">
                        {selectedComplaint.reference_number}
                      </p>
                    </div>

                    <span className={BADGE}>
                      {pretty(selectedComplaint.status)}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {Object.entries(selectedComplaint).map(([key, value]) => {
                      const displayValue =
                        value === null || value === undefined || value === ""
                          ? "—"
                          : typeof value === "object"
                            ? JSON.stringify(value, null, 2)
                            : String(value);

                      return (
                        <div
                          key={key}
                          className="min-w-0 rounded-xl border border-[#e5ebe6] bg-white p-4"
                        >
                          <p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#829087]">
                            {pretty(key)}
                          </p>

                          <p className="mt-2 break-words whitespace-pre-wrap text-sm font-medium leading-6 text-[#18392e]">
                            {displayValue}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Modal footer */}
            <div className="flex justify-end border-t border-[#edf1ed] bg-[#f7faf6] px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedComplaint(null);
                  setDetailsError("");
                  setDetailsLoading(false);
                }}
                className={BTN_OUTLINE}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prototype and integrity notice */}
      <section className="rounded-2xl border border-[#e8dfc9] bg-[#f8f5ec] p-5">
        <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#806a3f]">
          Prototype and integrity notice
        </p>

        <p className="mt-2 text-xs leading-5 text-[#81775f]">
          This academic prototype stores case records in the configured
          database and records application audit events. A live Hyperledger
          Fabric network and on-chain transaction viewer are not present in
          this version.
        </p>
      </section>
    </div>
  );
}
