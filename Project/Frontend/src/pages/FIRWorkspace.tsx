import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  addInvestigationActivity,
  downloadFIREvidence,
  downloadFIRPdf,
  EvidenceRecord,
  FIRRecord,
  InvestigationActivityRecord,
  getFIRDetails,
  listFIREvidence,
  listInvestigationActivities,
  uploadFIREvidence,
} from "../services/complaints";

const pretty = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const date = (value: string) => new Date(value).toLocaleString();

const getError = (error: unknown) =>
  (error as { response?: { data?: { detail?: string } } })?.response?.data
    ?.detail || "The request failed. Check your access and try again.";

export default function FIRWorkspacePage() {
  const { firId = "" } = useParams<{ firId: string }>();
  const { auth } = useAuth();

  const [fir, setFir] = useState<FIRRecord | null>(null);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [activities, setActivities] = useState<InvestigationActivityRecord[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [activityType, setActivityType] = useState("general");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const canAdd = auth?.role === "investigating_officer";

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [record, evidenceRecords, activityRecords] = await Promise.all([
        getFIRDetails(firId),
        listFIREvidence(firId),
        listInvestigationActivities(firId),
      ]);
      setFir(record);
      setEvidence(evidenceRecords);
      setActivities(activityRecords);
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (firId) void refresh();
  }, [firId]);

  async function submitEvidence(event: FormEvent) {
    event.preventDefault();
    if (!file) {
      setError("Choose a PDF, JPG or PNG file.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      await uploadFIREvidence(firId, file, description);
      setFile(null);
      setDescription("");
      setNotice("Evidence uploaded and its SHA-256 hash recorded.");
      await refresh();
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function submitActivity(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await addInvestigationActivity(firId, {
        title,
        details: details || undefined,
        activity_type: activityType,
      });
      setTitle("");
      setDetails("");
      setNotice("Investigation activity recorded.");
      await refresh();
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Case management</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#17372d]">
            Evidence & investigation record
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#245744]">
            {fir?.fir_number || "Loading FIR…"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Staff-only workspace. Internal investigation notes are not visible to citizens.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              void downloadFIRPdf(firId, fir?.fir_number || "FIR-Record").catch(
                (downloadError) => setError(getError(downloadError)),
              )
            }
            className="rounded-xl bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Download FIR PDF
          </button>
          <Link
            to="/"
            className="rounded-xl border border-[#dce5dd] bg-white px-4 py-2.5 text-sm font-semibold text-[#245744]"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {canAdd && (
        <div className="grid gap-5 lg:grid-cols-2">
          <form onSubmit={submitEvidence} className="panel space-y-3 p-5">
            <div>
              <p className="eyebrow">Evidence register</p>
              <h2 className="mt-1 text-lg font-bold text-[#17372d]">Upload evidence</h2>
            </div>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              required
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
            <p className="text-xs text-slate-500">
              PDF, JPG or PNG. Maximum 10 MB per file.
            </p>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              placeholder="Short description (optional)"
              className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm"
            />
            <button
              disabled={busy || !file}
              className="rounded-lg bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Uploading…" : "Upload evidence"}
            </button>
          </form>

          <form onSubmit={submitActivity} className="panel space-y-3 p-5">
            <div>
              <p className="eyebrow">Investigation log</p>
              <h2 className="mt-1 text-lg font-bold text-[#17372d]">Record activity</h2>
            </div>
            <input
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Activity title"
              className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm"
            />
            <select
              value={activityType}
              onChange={(event) => setActivityType(event.target.value)}
              className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm"
            >
              <option value="general">General update</option>
              <option value="evidence_collected">Evidence collected</option>
              <option value="witness_statement">Witness statement</option>
              <option value="field_visit">Field visit</option>
              <option value="follow_up">Follow-up</option>
              <option value="report_prepared">Report prepared</option>
            </select>
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1500}
              rows={3}
              placeholder="Internal details (not visible to citizens)"
              className="w-full rounded-lg border border-[#dce5dd] px-3 py-2 text-sm"
            />
            <button
              disabled={busy || title.trim().length < 3}
              className="rounded-lg bg-[#245744] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              Save activity
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="panel p-5 text-sm text-slate-500">Loading case records…</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="panel overflow-hidden">
            <div className="border-b border-[#edf1ed] p-5">
              <p className="eyebrow">Document repository</p>
              <h2 className="mt-1 text-lg font-bold text-[#17372d]">
                Evidence files ({evidence.length})
              </h2>
            </div>

            {evidence.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No evidence files have been uploaded.
              </p>
            ) : (
              <div className="divide-y divide-[#edf1ed]">
                {evidence.map((item) => (
                  <div key={item.evidence_id} className="space-y-2 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold text-[#263c31]">
                          {item.original_filename}
                        </p>
                        <p className="text-xs text-slate-500">
                          {pretty(item.evidence_type)} · Account {item.collected_by} ·{" "}
                          {date(item.collection_time)}
                        </p>
                      </div>
                      {auth?.role !== "audit_review_officer" && (
                        <button
                          onClick={() =>
                            void downloadFIREvidence(
                              firId,
                              item.evidence_id,
                              item.original_filename,
                            ).catch((downloadError) =>
                              setError(getError(downloadError)),
                            )
                          }
                          className="rounded-lg border border-[#dce5dd] px-3 py-2 text-xs font-semibold text-[#245744]"
                        >
                          Download
                        </button>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-xs text-slate-600">{item.description}</p>
                    )}

                    <p className="break-all font-mono text-[10px] text-slate-400">
                      SHA-256: {item.file_hash}
                    </p>

                    <p className="text-xs text-slate-500">
                      Integrity check:{" "}
                      {item.last_verification_result === true
                        ? "Hash matched"
                        : item.last_verification_result === false
                          ? "Hash mismatch — investigate"
                          : "Not verified yet"}
                      {item.last_verified_at
                        ? ` · ${date(item.last_verified_at)}`
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel overflow-hidden">
            <div className="border-b border-[#edf1ed] p-5">
              <p className="eyebrow">Chronological record</p>
              <h2 className="mt-1 text-lg font-bold text-[#17372d]">
                Investigation activities ({activities.length})
              </h2>
            </div>

            {activities.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No investigation activities recorded.
              </p>
            ) : (
              <ol className="divide-y divide-[#edf1ed]">
                {activities.map((activity) => (
                  <li key={activity.activity_id} className="space-y-1 p-4">
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="text-sm font-semibold text-[#263c31]">
                        {activity.title}
                      </p>
                      <span className="text-[11px] text-slate-500">
                        {pretty(activity.activity_type)}
                      </span>
                    </div>
                    {activity.details && (
                      <p className="whitespace-pre-wrap text-sm text-slate-600">
                        {activity.details}
                      </p>
                    )}
                    <p className="text-xs text-slate-400">
                      {activity.created_by_name} · {date(activity.created_at)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
