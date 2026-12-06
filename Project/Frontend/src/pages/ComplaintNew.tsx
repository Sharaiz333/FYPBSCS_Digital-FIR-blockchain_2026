import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FormField } from "../components/FormField";
import { CRIME_CATEGORIES } from "../constants/complaintOptions";
import {
  fetchMyProfile,
  listStations,
  MyProfile,
  StationRecord,
  submitComplaint,
} from "../services/complaints";
import { ComplaintFormErrors, ComplaintFormValues } from "../types/complaint";
import { currentDateTimeLocal, validateComplaint } from "../utils/validation";

type FieldName = keyof ComplaintFormValues;

const EMPTY_VALUES: ComplaintFormValues = {
  stationId: "",
  crimeCategory: "",
  incidentDateTime: "",
  incidentLocation: "",
  description: "",
  suspectDetails: "",
  witnessDetails: "",
  complainantName: "",
  complainantCnic: "",
  complainantPhone: "",
  complainantAddress: "",
};

/* Home-page colour tokens (kept local so this page does not depend on navy-* / accent-* theme colours) */
const CARD =
  "rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-6 shadow-[0_8px_30px_rgba(20,50,35,.04)]";
const SECTION_TITLE = "mb-1 text-base font-extrabold text-[#18392e]";
const BTN_PRIMARY =
  "rounded-xl bg-[#123b32] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142] focus:outline-none focus:ring-4 focus:ring-[#c5a66b]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";
const BTN_OUTLINE =
  "rounded-xl border border-[#dfe7e1] bg-white px-4 py-2.5 text-sm font-bold text-[#174737] transition hover:bg-[#eff4f0]";

/* Input styling matching the home / login / register pages (replaces inputClasses from FormField) */
function inputStyle(hasError: boolean) {
  return `w-full rounded-xl border bg-[#fbfcf9] px-4 py-3 text-sm text-[#18352c] outline-none transition placeholder:text-[#9aa79e] focus:bg-white focus:ring-4 ${
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-red-200/60"
      : "border-[#dfe7e1] focus:border-[#c5a66b] focus:ring-[#c5a66b]/15"
  }`;
}

/* Fields copied from the officer-verified citizen profile (shown read-only to citizens) */
function profileValues(p: MyProfile): Partial<ComplaintFormValues> {
  return {
    stationId: p.station_id ?? "",
    complainantName: p.full_name,
    complainantCnic: p.cnic ?? "", 
    complainantPhone: p.phone ?? "",
    complainantAddress: p.address ?? "",
  };
}

export function ComplaintNewPage() {
  const { auth } = useAuth();
  const isOfficer = auth?.role === "police_officer";
  const defaultName = isOfficer ? "" : (auth?.fullName ?? "");
  const [values, setValues] = useState<ComplaintFormValues>({
    ...EMPTY_VALUES,
    complainantName: defaultName,
  });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [declared, setDeclared] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [stations, setStations] = useState<StationRecord[]>([]);
  const [stationsError, setStationsError] = useState("");
  useEffect(() => {
    if (!isOfficer) return; // citizens use the station assigned when police approved their registration
    listStations()
      .then(setStations)
      .catch(() =>
        setStationsError(
          "Police stations could not be loaded. Check the backend connection.",
        ),
      );
  }, [isOfficer]);

  // Citizens: load the verified profile (name, CNIC, mobile, address, assigned station).
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [profileError, setProfileError] = useState("");
  useEffect(() => {
    if (isOfficer || !auth) return;
    fetchMyProfile()
      .then((p) => {
        setProfile(p);
        setValues((current) => ({ ...current, ...profileValues(p) }));
      })
      .catch(() =>
        setProfileError(
          "Your verified details could not be loaded. Check the backend connection.",
        ),
      );
  }, [isOfficer, auth?.userId]);

  // Errors are always calculated from the current values. They are only
  // SHOWN for fields the user has left, or for every field after a submit
  // attempt, so people aren't shouted at while still typing.
  const allErrors = useMemo(() => validateComplaint(values), [values]);
  const visibleErrors: ComplaintFormErrors = {};
  (Object.keys(allErrors) as FieldName[]).forEach((name) => {
    if (submitAttempted || touched[name]) visibleErrors[name] = allErrors[name];
  });
  const declarationError =
    submitAttempted && !declared
      ? "You must confirm the declaration to submit."
      : "";

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleBlur(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  // Props shared by every input: wiring, accessibility and error styling.
  function fieldProps(name: FieldName) {
    const hasError = Boolean(visibleErrors[name]);
    return {
      id: name,
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      "aria-invalid": hasError,
      "aria-describedby": hasError ? `${name}-error` : undefined,
      className: inputStyle(hasError),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitAttempted(true);
    setSubmitError("");

    const firstInvalid = (Object.keys(allErrors) as FieldName[])[0];
    if (firstInvalid || !declared) {
      // Read-only profile fields have no input to focus, so explain the problem instead.
      if (
        firstInvalid &&
        !isOfficer &&
        !document.getElementById(firstInvalid)
      ) {
        setSubmitError(
          "Your verified profile or assigned police station is incomplete. Please contact your police station.",
        );
        return;
      }
      // Move the keyboard focus to the first problem.
      if (firstInvalid) document.getElementById(firstInvalid)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitComplaint(values);
      setReferenceNumber(result.referenceNumber);
    } catch (error) {
      const detail = (error as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setSubmitError(
        detail || "Your complaint could not be submitted. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function fileAnother() {
    setValues({
      ...EMPTY_VALUES,
      complainantName: defaultName,
      ...(profile ? profileValues(profile) : {}),
    });
    setTouched({});
    setDeclared(false);
    setSubmitAttempted(false);
    setReferenceNumber("");
  }

  const fontStyles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

      .complaint-page { font-family: 'DM Sans', sans-serif; }
      .complaint-page h1,
      .complaint-page h2,
      .complaint-page h3 { font-family: 'Manrope', sans-serif; }
    `}</style>
  );

  // ---- Success screen ----
  if (referenceNumber) {
    return (
      <div className="complaint-page mx-auto max-w-xl rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-8 text-center text-[#18352c] shadow-[0_8px_30px_rgba(20,50,35,.04)]">
        {fontStyles}
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#c5a66b]/40 bg-[#edf4ef] text-xl text-[#174737]">
          ✓
        </div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#15392e]">
          {isOfficer ? "Register Walk-in Complaint" : "File a Complaint"}
        </h1>
        <p className="mt-1 text-sm text-[#77877d]">
          {isOfficer
            ? "Record a complaint on behalf of a citizen visiting the police station."
            : "Your complaint has been saved and will be reviewed by police."}
        </p>
        <div className="mt-5 rounded-2xl border border-[#e0e9e1] bg-[#edf3ed] p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#a1854d]">
            Complaint reference
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-[#174737]">
            {referenceNumber}
          </p>
          <p className="mt-1 text-xs text-[#77877d]">
            Keep this reference number to track your complaint.
          </p>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className={BTN_PRIMARY}>
            Back to dashboard
          </Link>
          <button type="button" onClick={fileAnother} className={BTN_OUTLINE}>
            File another complaint
          </button>
        </div>
      </div>
    );
  }

  // ---- Form ----
  return (
    <div className="complaint-page mx-auto max-w-3xl text-[#18352c]">
      {fontStyles}
      <div className="mb-6">
        <h1 className="text-xl font-extrabold tracking-tight text-[#15392e]">
          File a Complaint
        </h1>
        <p className="mt-1 text-sm text-[#77877d]">
          Provide accurate details. Police will review your complaint before an
          FIR is created.
        </p>
      </div>

      {stationsError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {stationsError}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Incident details */}
        <section className={CARD}>
          <h2 className={SECTION_TITLE}>Incident details</h2>
          <div className="mb-4 h-[2px] w-10 rounded-full bg-[#c5a66b]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isOfficer && (
              <FormField
                id="stationId"
                label="Police station"
                required
                error={visibleErrors.stationId}
              >
                <select {...fieldProps("stationId")}>
                  <option value="">Select a station…</option>
                  {stations.map((station) => (
                    <option key={station.station_id} value={station.station_id}>
                      {station.name}
                      {station.location ? ` (${station.location})` : ""}
                    </option>
                  ))}
                </select>
              </FormField>
            )}

            <FormField
              id="crimeCategory"
              label="Crime category"
              required
              error={visibleErrors.crimeCategory}
            >
              <select {...fieldProps("crimeCategory")}>
                <option value="">Select a category…</option>
                {CRIME_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="incidentDateTime"
              label="Date and time of incident"
              required
              error={visibleErrors.incidentDateTime}
            >
              <input
                type="datetime-local"
                max={currentDateTimeLocal()}
                {...fieldProps("incidentDateTime")}
              />
            </FormField>

            <FormField
              id="incidentLocation"
              label="Location of incident"
              required
              error={visibleErrors.incidentLocation}
            >
              <input
                type="text"
                placeholder="Street, area, city"
                maxLength={200}
                {...fieldProps("incidentLocation")}
              />
            </FormField>
          </div>

          <div className="mt-4">
            <FormField
              id="description"
              label="What happened?"
              required
              hint={`${values.description.length}/2000 characters`}
              error={visibleErrors.description}
            >
              <textarea
                rows={5}
                maxLength={2000}
                placeholder="Describe the incident in your own words."
                {...fieldProps("description")}
              />
            </FormField>
          </div>
        </section>

        {/* Citizen: verified details, read-only */}
        {!isOfficer && (
          <section className={CARD}>
            <h2 className={SECTION_TITLE}>Your verified details</h2>
            <p className="mb-4 text-xs text-[#829087]">
              These details were verified by police during registration and
              cannot be changed here.
            </p>
            {profileError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {profileError}
              </p>
            ) : !profile ? (
              <p className="text-sm text-[#77877d]">Loading your details…</p>
            ) : (
              <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-[#e0e9e1] bg-[#edf3ed] p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Full name
                  </dt>
                  <dd className="mt-1 font-bold text-[#18392e]">
                    {profile.full_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    CNIC
                  </dt>
                  <dd className="mt-1 font-mono text-[#18392e]">
                    {profile.cnic}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Mobile number
                  </dt>
                  <dd className="mt-1 text-[#18392e]">{profile.phone}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Address
                  </dt>
                  <dd className="mt-1 text-[#18392e]">
                    {profile.address || "—"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a1854d]">
                    Police station
                  </dt>
                  <dd className="mt-1 font-bold text-[#18392e]">
                    {profile.station_name || "Not assigned yet"}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        )}

        {/* Officer (walk-in): editable complainant details */}
        {isOfficer && (
          <section className={CARD}>
            <h2 className={SECTION_TITLE}>Complainant details</h2>
            <p className="mb-4 text-xs text-[#829087]">
              Stored securely off-chain. Personal details are never written to
              the blockchain.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="complainantName"
                label="Full name"
                required
                error={visibleErrors.complainantName}
              >
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  {...fieldProps("complainantName")}
                />
              </FormField>

              <FormField
                id="complainantCnic"
                label="CNIC"
                required
                hint="Format: 12345-1234567-1"
                error={visibleErrors.complainantCnic}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="12345-1234567-1"
                  maxLength={15}
                  {...fieldProps("complainantCnic")}
                />
              </FormField>

              <FormField
                id="complainantPhone"
                label="Mobile number"
                required
                hint="Example: 0300-1234567"
                error={visibleErrors.complainantPhone}
              >
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="0300-1234567"
                  maxLength={12}
                  {...fieldProps("complainantPhone")}
                />
              </FormField>

              <FormField id="complainantAddress" label="Address">
                <input
                  type="text"
                  autoComplete="street-address"
                  maxLength={200}
                  {...fieldProps("complainantAddress")}
                />
              </FormField>
            </div>
          </section>
        )}

        {/* Optional information */}
        <section className={CARD}>
          <h2 className="mb-4 text-base font-extrabold text-[#18392e]">
            Additional information
          </h2>
          <div className="space-y-4">
            <FormField
              id="suspectDetails"
              label="Suspect details"
              hint="Name, description or anything that helps identify them."
            >
              <textarea
                rows={3}
                maxLength={1000}
                {...fieldProps("suspectDetails")}
              />
            </FormField>
            <FormField
              id="witnessDetails"
              label="Witness details"
              hint="Anyone who saw what happened and can be contacted."
            >
              <textarea
                rows={3}
                maxLength={1000}
                {...fieldProps("witnessDetails")}
              />
            </FormField>
          </div>
        </section>

        {/* Declaration */}
        <section className={CARD}>
          <label className="flex items-start gap-3 text-sm leading-6 text-[#41584b]">
            <input
              type="checkbox"
              checked={declared}
              onChange={(event) => setDeclared(event.target.checked)}
              aria-invalid={Boolean(declarationError)}
              aria-describedby={
                declarationError ? "declaration-error" : undefined
              }
              className="mt-1 h-4 w-4 rounded border-[#cad6cd] accent-[#123b32]"
            />
            <span>
              {isOfficer
                ? "I confirm that I have recorded the citizen's statement accurately and that the information provided is true to the best of my knowledge."
                : "I confirm that the information above is true to the best of my knowledge. I understand that giving false information to the police is an offence."}
            </span>
          </label>
          {declarationError && (
            <p
              id="declaration-error"
              className="mt-2 text-xs text-red-600"
              role="alert"
            >
              {declarationError}
            </p>
          )}
        </section>

        {submitError && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link to="/" className={BTN_OUTLINE}>
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || (!isOfficer && !profile)}
            className={BTN_PRIMARY}
          >
            {isSubmitting ? "Submitting…" : "Submit complaint"}
          </button>
        </div>
      </form>
    </div>
  );
}
