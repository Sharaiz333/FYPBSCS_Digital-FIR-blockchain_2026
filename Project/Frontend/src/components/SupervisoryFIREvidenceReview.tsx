import { useEffect, useState } from "react";
import {
  downloadFIREvidence,
  EvidenceRecord,
  listFIREvidence,
  verifyFIREvidence,
} from "../services/complaints";

interface Props {
  firId: string;
}

const pretty = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const date = (value: string) => new Date(value).toLocaleString();

function getError(error: unknown): string {
  return (
    (error as { response?: { data?: { detail?: string } } })?.response?.data
      ?.detail || "Unable to load or verify evidence. Please try again."
  );
}

export default function SupervisoryFIREvidenceReview({ firId }: Props) {
  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refreshEvidence() {
    setLoading(true);
    setError("");
    try {
      setEvidence(await listFIREvidence(firId));
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshEvidence();
  }, [firId]);

  async function verify(item: EvidenceRecord) {
    setBusyId(item.evidence_id);
    setError("");
    setNotice("");
    try {
      const result = await verifyFIREvidence(firId, item.evidence_id);
      await refreshEvidence();
      setNotice(
        result.match
          ? `Integrity verified for ${item.original_filename}. The SHA-256 hash matches.`
          : `WARNING: The stored file hash does not match ${item.original_filename}.`,
      );
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#dce7dd] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf1ed] pb-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#a1854d]">
            Evidence review
          </p>
          <h4 className="mt-1 text-sm font-extrabold text-[#18392e]">
            Evidence submitted by the Investigating Officer
          </h4>
        </div>
        <button
          type="button"
          onClick={() => void refreshEvidence()}
          disabled={loading || !!busyId}
          className="rounded-lg border border-[#dfe7e1] px-3 py-2 text-xs font-bold text-[#174737] disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="py-4 text-sm text-slate-500">Loading evidence records…</p>
      ) : evidence.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">
          No evidence has been uploaded for this FIR.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {evidence.map((item) => (
            <article
              key={item.evidence_id}
              className="rounded-xl border border-[#e7ece7] bg-[#fbfcf9] p-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-bold text-[#18392e]">
                    {item.original_filename}
                  </p>
                  <p className="mt-1 text-xs text-[#718177]">
                    {pretty(item.evidence_type)} · Collected {date(item.collection_time)}
                  </p>
                  <p className="mt-1 text-xs text-[#718177]">
                    Uploaded by account: {item.collected_by}
                  </p>
                  {item.description && (
                    <p className="mt-2 whitespace-pre-wrap text-xs text-[#52665a]">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void downloadFIREvidence(
                        firId,
                        item.evidence_id,
                        item.original_filename,
                      ).catch((downloadError) => setError(getError(downloadError)))
                    }
                    className="rounded-lg border border-[#dfe7e1] bg-white px-3 py-2 text-xs font-bold text-[#174737]"
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    disabled={!!busyId}
                    onClick={() => void verify(item)}
                    className="rounded-lg bg-[#123b32] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {busyId === item.evidence_id ? "Verifying…" : "Verify integrity"}
                  </button>
                </div>
              </div>

              <p className="mt-3 break-all font-mono text-[10px] leading-5 text-[#7a8980]">
                SHA-256: {item.file_hash}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#52665a]">Last integrity check:</span>
                {item.last_verification_result === true ? (
                  <span className="font-bold text-emerald-700">Hash matched</span>
                ) : item.last_verification_result === false ? (
                  <span className="font-bold text-red-700">Hash mismatch — investigate</span>
                ) : (
                  <span className="text-slate-500">Not verified yet</span>
                )}
                {item.last_verified_at && (
                  <span className="text-slate-500">
                    · {date(item.last_verified_at)}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
