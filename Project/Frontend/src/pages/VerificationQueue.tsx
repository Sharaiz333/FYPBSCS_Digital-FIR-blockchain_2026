import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  decideCitizen,
  errorDetail,
  fetchCitizensForVerification,
} from "../services/registration";
import { PendingCitizen } from "../types/registration";
import { listStations, StationRecord } from "../services/complaints";

type PendingAction = { id: string; type: "approve" | "reject" };

export function VerificationQueuePage() {
  const [citizens, setCitizens] = useState<PendingCitizen[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [action, setAction] = useState<PendingAction | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [rowError, setRowError] = useState("");
  const [notice, setNotice] = useState("");
  const [stations, setStations] = useState<StationRecord[]>([]);
  const [stationId, setStationId] = useState("");

  async function load() {
    setLoading(true);
    setLoadError("");
    try {
      setCitizens(await fetchCitizensForVerification());
    } catch (err) {
      setLoadError(errorDetail(err, "Could not load the verification queue."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    listStations()
      .then(setStations)
      .catch(() => setLoadError("Police stations could not be loaded."));
  }, []);

  function startAction(id: string, type: "approve" | "reject") {
    setAction({ id, type });
    setReason("");
    setStationId("");
    setRowError("");
  }

  async function confirmAction() {
    if (!action) return;
    if (action.type === "reject" && !reason.trim()) {
      setRowError("Enter a reason for rejecting this registration.");
      return;
    }
    if (action.type === "approve" && !stationId) {
      setRowError("Select the police station this citizen belongs to.");
      return;
    }
    setBusy(true);
    setRowError("");
    try {
      await decideCitizen(
        action.id,
        action.type === "approve",
        reason.trim() || undefined,
        action.type === "approve" ? stationId : undefined,
      );
      const person = citizens.find((c) => c.user_id === action.id);
      setNotice(
        `${person?.full_name ?? "Citizen"} was ${action.type === "approve" ? "approved" : "rejected"}.`,
      );
      setAction(null);
      await load();
    } catch (err) {
      setRowError(
        errorDetail(err, "The decision could not be saved. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="verification-page mx-auto max-w-4xl text-[#18352c]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        .verification-page { font-family: 'DM Sans', sans-serif; }
        .verification-page h1,
        .verification-page h2,
        .verification-page h3 { font-family: 'Manrope', sans-serif; }
      `}</style>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#15392e]">
            Citizen verification
          </h1>
          <p className="mt-1 text-sm text-[#77877d]">
            Compare each registration with the person's original CNIC before
            approving.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-bold text-[#8a703f] hover:underline"
        >
          ← Dashboard
        </Link>
      </div>

      {notice && (
        <p
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          {notice}
        </p>
      )}
      {loadError && (
        <p
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {loadError}
        </p>
      )}
      {loading && <p className="text-sm text-[#77877d]">Loading…</p>}
      {!loading && !loadError && citizens.length === 0 && (
        <p className="rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-6 text-sm text-[#77877d] shadow-[0_8px_30px_rgba(20,50,35,.04)]">
          No registrations are waiting for verification.
        </p>
      )}

      <ul className="space-y-4">
        {citizens.map((citizen) => {
          const isActive = action?.id === citizen.user_id;
          return (
            <li
              key={citizen.user_id}
              className="rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-5 shadow-[0_8px_30px_rgba(20,50,35,.04)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-extrabold text-[#18392e]">
                    {citizen.full_name}
                  </p>
                  <p className="text-xs text-[#829087]">
                    @{citizen.username} · registered{" "}
                    {new Date(citizen.created_at).toLocaleString()}
                  </p>
                </div>
                {!isActive && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => startAction(citizen.user_id, "approve")}
                      className="rounded-xl bg-[#123b32] px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1b5142]"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => startAction(citizen.user_id, "reject")}
                      className="rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 h-[2px] w-10 rounded-full bg-[#c5a66b]" />

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    CNIC
                  </dt>
                  <dd className="font-mono text-[#18392e]">{citizen.cnic}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Mobile
                  </dt>
                  <dd className="text-[#18392e]">{citizen.phone}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Address
                  </dt>
                  <dd className="text-[#18392e]">{citizen.address || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Email
                  </dt>
                  <dd className="text-[#18392e]">{citizen.email || "—"}</dd>
                </div>
              </dl>

              {isActive && action && (
                <div className="mt-4 rounded-2xl border border-[#e0e9e1] bg-[#edf3ed] p-4">
                  {action.type === "approve" ? (
                    <div>
                      <p className="text-sm leading-6 text-[#41584b]">
                        Confirm that you have checked this person's{" "}
                        <strong>original CNIC</strong> and the details above
                        match. They will be able to log in immediately.
                      </p>
                      <label
                        htmlFor="assign-station"
                        className="mb-1.5 mt-4 block text-sm font-bold text-[#41584b]"
                      >
                        Assign police station
                      </label>
                      <select
                        id="assign-station"
                        value={stationId}
                        onChange={(event) => setStationId(event.target.value)}
                        className="w-full rounded-xl border border-[#dfe7e1] bg-[#fbfcf9] px-3.5 py-2.5 text-sm text-[#18352c] outline-none transition focus:border-[#c5a66b] focus:bg-white focus:ring-4 focus:ring-[#c5a66b]/15"
                      >
                        <option value="">Select a station…</option>
                        {stations.map((station) => (
                          <option
                            key={station.station_id}
                            value={station.station_id}
                          >
                            {station.name}
                            {station.location ? ` (${station.location})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="reject-reason"
                        className="mb-1.5 block text-sm font-bold text-[#41584b]"
                      >
                        Reason for rejection
                      </label>
                      <input
                        id="reject-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        maxLength={300}
                        className="w-full rounded-xl border border-[#dfe7e1] bg-[#fbfcf9] px-3.5 py-2.5 text-sm text-[#18352c] outline-none transition focus:border-[#c5a66b] focus:bg-white focus:ring-4 focus:ring-[#c5a66b]/15"
                      />
                    </div>
                  )}
                  {rowError && (
                    <p className="mt-2 text-sm text-red-600" role="alert">
                      {rowError}
                    </p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={confirmAction}
                      disabled={busy}
                      className={`rounded-xl px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 ${
                        action.type === "approve"
                          ? "bg-[#123b32] hover:bg-[#1b5142]"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {busy
                        ? "Saving…"
                        : action.type === "approve"
                          ? "Confirm approval"
                          : "Confirm rejection"}
                    </button>
                    <button
                      onClick={() => setAction(null)}
                      disabled={busy}
                      className="rounded-xl border border-[#dfe7e1] bg-white px-4 py-2 text-sm font-bold text-[#174737] transition hover:bg-[#eff4f0]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
