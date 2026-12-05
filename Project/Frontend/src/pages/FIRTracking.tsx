import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getFIRTracking, FIRTrackingRecord } from "../services/complaints";

const pretty = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function FIRTrackingPage() {
  const { firId } = useParams<{ firId: string }>();
  const [tracking, setTracking] = useState<FIRTrackingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTracking() {
      if (!firId) {
        setError("The FIR reference is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const result = await getFIRTracking(firId);
        if (active) setTracking(result);
      } catch {
        if (active) {
          setError(
            "We could not load this FIR tracking record. It may not belong to your account, or it may no longer be available."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTracking();
    return () => {
      active = false;
    };
  }, [firId]);

  if (loading) {
    return (
      <section className="panel p-6 text-sm text-slate-600">
        Loading FIR tracking history…
      </section>
    );
  }

  if (error || !tracking) {
    return (
      <section className="panel p-6">
        <p className="font-semibold text-red-700">{error || "Tracking record not found."}</p>
        <Link to="/" className="mt-4 inline-flex text-sm font-semibold text-[#245744] hover:underline">
          Return to dashboard
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Citizen case tracking</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#17372d]">
            FIR tracking history
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Follow the recorded progress of your registered FIR.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-xl border border-[#dce5dd] bg-white px-4 py-2.5 text-sm font-semibold text-[#245744] hover:bg-[#f7f9f7]"
        >
          Back to dashboard
        </Link>
      </div>

      <section className="panel grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <p className="eyebrow">FIR number</p>
          <p className="mt-2 break-all text-lg font-extrabold text-[#245744]">
            {tracking.fir_number}
          </p>
        </div>
        <div>
          <p className="eyebrow">Complaint reference</p>
          <p className="mt-2 break-all text-sm font-bold text-[#263c31]">
            {tracking.complaint_reference}
          </p>
        </div>
        <div>
          <p className="eyebrow">Current status</p>
          <span className="mt-2 inline-flex rounded-full bg-[#edf3ee] px-3 py-1.5 text-sm font-semibold text-[#42644f]">
            {pretty(tracking.current_status)}
          </span>
        </div>
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="border-b border-[#edf1ed] pb-4">
          <p className="eyebrow">Chronological record</p>
          <h2 className="mt-1 text-lg font-bold text-[#17372d]">Case progress</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            This timeline shows general case milestones only. Confidential investigation
            notes and internal police information are not displayed here.
          </p>
        </div>

        {tracking.events.length === 0 ? (
          <p className="py-6 text-sm text-slate-500">
            No tracking events have been recorded yet.
          </p>
        ) : (
          <ol className="mt-5 space-y-0">
            {tracking.events.map((event, index) => (
              <li key={event.event_id} className="relative flex gap-4 pb-7 last:pb-0">
                <div className="relative flex w-5 shrink-0 justify-center">
                  {index !== tracking.events.length - 1 && (
                    <span className="absolute top-5 h-full w-px bg-[#dce5dd]" />
                  )}
                  <span className="relative z-10 mt-1 h-3 w-3 rounded-full border-2 border-[#245744] bg-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#263c31]">{event.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatDate(event.created_at)}</p>
                  {event.status && (
                    <span className="mt-2 inline-flex rounded-full bg-[#f1f4f1] px-2.5 py-1 text-[11px] font-medium text-[#607267]">
                      Status: {pretty(event.status)}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
