import { ChangeEvent, FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { FormField } from "../components/FormField";
import { errorDetail, registerCitizen } from "../services/registration";
import { RegisterErrors, RegisterValues } from "../types/registration";
import { validateRegistration } from "../utils/validation";

const EMPTY_VALUES: RegisterValues = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  cnic: "",
  phone: "",
  address: "",
};

type FieldName = keyof RegisterValues;

function PoliceLogo({
  large = false,
  variant = "dark",
}: {
  large?: boolean;
  variant?: "dark" | "light";
}) {
  const isDark = variant === "dark";

  return (
    <div className={`flex items-center ${large ? "gap-4" : "gap-3"}`}>
      <img
        src="/images/logo.png"
        alt="Digital FIR Logo"
        className={`shrink-0 object-contain ${large ? "h-16 w-16" : "h-12 w-12"}`}
      />

      <div className="min-w-0">
        <div
          className={`whitespace-nowrap font-extrabold tracking-tight ${
            large ? "text-2xl" : "text-lg"
          } ${isDark ? "text-[#18392e]" : "text-[#F5E6C5]"}`}
        >
          DIGITAL FIR
        </div>

        <div
          className={`whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.18em] ${
            isDark ? "text-[#987b43]" : "text-[#e5cf9d]"
          }`}
        >
          Pakistan Police Portal
        </div>
      </div>
    </div>
  );
}

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
      <path
        d="M19 12H5M12 19L5 12L12 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Input styling matching the home / login pages (replaces inputClasses from FormField) */
function inputStyle(hasError: boolean) {
  return `w-full rounded-xl border bg-[#fbfcf9] px-4 py-3 text-sm text-[#18352c] outline-none transition placeholder:text-[#9aa79e] focus:bg-white focus:ring-4 ${
    hasError
      ? "border-red-300 focus:border-red-400 focus:ring-red-200/60"
      : "border-[#dfe7e1] focus:border-[#c5a66b] focus:ring-[#c5a66b]/15"
  }`;
}

const STEPS = [
  {
    n: "01",
    title: "Create your account",
    desc: "Register with your personal details and CNIC.",
  },
  {
    n: "02",
    title: "Police verification",
    desc: "Your registration is reviewed before access is enabled.",
  },
  {
    n: "03",
    title: "File and track",
    desc: "Submit complaints and follow FIR progress after approval.",
  },
];

export default function Register() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const allErrors = validateRegistration(values);
  const visibleErrors: RegisterErrors = {};

  (Object.keys(allErrors) as FieldName[]).forEach((name) => {
    if (submitAttempted || touched[name]) visibleErrors[name] = allErrors[name];
  });

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setSubmitError("");
  }

  function handleBlur(event: ChangeEvent<HTMLInputElement>) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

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
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      setSuccessMessage(await registerCitizen(values));
    } catch (error) {
      setSubmitError(
        errorDetail(
          error,
          "Registration could not be completed. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="register-page grid min-h-screen bg-[#f5f7f3] text-[#18352c] lg:grid-cols-[0.8fr_1.2fr]">
      <style>{`
				@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

				.register-page { font-family: 'DM Sans', sans-serif; }
				.register-page h1,
				.register-page h2,
				.register-page h3 { font-family: 'Manrope', sans-serif; }

				/* Put your picture at /public/images/register-bg.jpg.
				   Falls back to the login picture, then the home cover image. */
				.register-visual {
					background:
						linear-gradient(90deg, rgba(5,28,23,.9) 0%, rgba(7,35,28,.72) 55%, rgba(7,35,28,.45) 100%),
						linear-gradient(0deg, rgba(5,25,21,.45), transparent),
						url('/images/register-bg.jpg'),
						url('/images/login-bg.jpg'),
						url('/images/cover-image.jpg');
					background-size: cover;
					background-position: center;
					background-repeat: no-repeat;
				}

				.animate-in { animation: fadeUp .85s cubic-bezier(.2,.7,.2,1) both; }
				.delay-1 { animation-delay: .12s; }
				.delay-2 { animation-delay: .24s; }
				.delay-3 { animation-delay: .36s; }

				@keyframes fadeUp {
					from { opacity: 0; transform: translateY(24px); }
					to { opacity: 1; transform: translateY(0); }
				}

				@keyframes pulseSoft {
					0%, 100% { opacity: .65; transform: scale(.98); }
					50% { opacity: 1; transform: scale(1.03); }
				}
				.pulse-animation { animation: pulseSoft 3s ease-in-out infinite; }

				@media (prefers-reduced-motion: reduce) {
					*, *::before, *::after {
						animation-duration: .01ms !important;
						animation-iteration-count: 1 !important;
						transition-duration: .01ms !important;
					}
				}
			`}</style>

      {/* Left visual panel */}
      <section className="register-visual relative isolate hidden overflow-hidden px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 top-[30%] h-[390px] w-[390px] rounded-full border border-[#d4bd87]/20" />

        <Link
          to="/"
          aria-label="Digital FIR homepage"
          className="relative w-fit"
        >
          <PoliceLogo variant="light" />
        </Link>

        <div className="relative max-w-md">
          <div className="animate-in inline-flex items-center gap-2 rounded-full border border-[#d4bd87]/40 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#e8d6aa] backdrop-blur-md">
            <span className="pulse-animation h-2 w-2 rounded-full bg-[#d7bd83]" />
            Citizen Registration
          </div>

          <h1 className="animate-in delay-1 mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-[44px]">
            Create Your Account.
            <br />
            Report with <span className="text-[#d9c18c]">Confidence.</span>
          </h1>

          <p className="animate-in delay-2 mt-6 text-sm leading-8 text-white/90">
            Register once to file complaints and follow every update on your FIR
            through a secure, permission-based digital portal.
          </p>

          <div className="animate-in delay-3 mt-9 space-y-4 border-t border-white/15 pt-7">
            {STEPS.map((step) => (
              <div key={step.n} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4bd87]/30 bg-white/[0.08] text-xs font-extrabold text-[#e2ca91]">
                  {step.n}
                </div>
                <div>
                  <p className="text-sm font-bold">{step.title}</p>
                  <p className="mt-1 text-xs leading-5 text-white/65">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[11px] text-white/60">
          Academic prototype • Demonstration environment
        </p>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#d1b477] to-transparent" />
      </section>

      {/* Right form panel */}
      <section className="relative flex items-center justify-center px-5 py-16 sm:px-10">
        <Link
          to="/"
          className="absolute left-5 top-6 inline-flex items-center gap-2 text-xs font-bold text-[#53665d] transition hover:text-[#123b32] sm:left-10"
        >
          <ArrowLeftIcon /> Back to home
        </Link>

        <div className="w-full max-w-2xl">
          <div className="mb-8 mt-6 lg:hidden">
            <Link
              to="/"
              aria-label="Digital FIR homepage"
              className="inline-block"
            >
              <PoliceLogo variant="dark" />
            </Link>
          </div>

          <div className="animate-in rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-6 shadow-[0_8px_30px_rgba(20,50,35,.06)] sm:p-9">
            <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-[#a1854d]">
              New citizen
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#15392e]">
              Create a citizen account
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#77877d]">
              Your account will be reviewed by police before you can file a
              complaint.
            </p>
            <div className="mt-6 h-[2px] w-10 rounded-full bg-[#c5a66b]" />

            {successMessage ? (
              <div className="mt-6" role="status">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                  {successMessage}
                </p>
                <Link
                  to="/login"
                  className="mt-5 inline-flex rounded-xl bg-[#123b32] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142]"
                >
                  Go to login
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-7 space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    id="fullName"
                    label="Full name"
                    required
                    error={visibleErrors.fullName}
                  >
                    <input
                      autoComplete="name"
                      maxLength={100}
                      {...fieldProps("fullName")}
                    />
                  </FormField>
                  <FormField
                    id="username"
                    label="Username"
                    required
                    error={visibleErrors.username}
                  >
                    <input
                      autoComplete="username"
                      maxLength={50}
                      {...fieldProps("username")}
                    />
                  </FormField>
                  <FormField
                    id="email"
                    label="Email address"
                    error={visibleErrors.email}
                  >
                    <input
                      type="email"
                      autoComplete="email"
                      {...fieldProps("email")}
                    />
                  </FormField>
                  <FormField
                    id="phone"
                    label="Mobile number"
                    required
                    hint="Example: 0300-1234567"
                    error={visibleErrors.phone}
                  >
                    <input
                      type="tel"
                      autoComplete="tel"
                      placeholder="0300-1234567"
                      maxLength={12}
                      {...fieldProps("phone")}
                    />
                  </FormField>
                  <FormField
                    id="cnic"
                    label="CNIC"
                    required
                    hint="Format: 12345-1234567-1"
                    error={visibleErrors.cnic}
                  >
                    <input
                      inputMode="numeric"
                      placeholder="12345-1234567-1"
                      maxLength={15}
                      {...fieldProps("cnic")}
                    />
                  </FormField>
                  <FormField
                    id="address"
                    label="Address"
                    error={visibleErrors.address}
                  >
                    <input
                      autoComplete="street-address"
                      maxLength={200}
                      {...fieldProps("address")}
                    />
                  </FormField>
                  <FormField
                    id="password"
                    label="Password"
                    required
                    error={visibleErrors.password}
                  >
                    <input
                      type="password"
                      autoComplete="new-password"
                      {...fieldProps("password")}
                    />
                  </FormField>
                  <FormField
                    id="confirmPassword"
                    label="Confirm password"
                    required
                    error={visibleErrors.confirmPassword}
                  >
                    <input
                      type="password"
                      autoComplete="new-password"
                      {...fieldProps("confirmPassword")}
                    />
                  </FormField>
                </div>
                {submitError && (
                  <p
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    role="alert"
                  >
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-[#123b32] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142] disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? "Creating account..." : "Create account"}
                </button>
                <p className="text-center text-sm text-[#75847b]">
                  Already registered?{" "}
                  <Link
                    to="/login"
                    className="font-bold text-[#8a703f] hover:underline"
                  >
                    Log in
                  </Link>
                </p>
              </form>
            )}
          </div>

          <p className="mt-5 text-center text-[11px] leading-5 text-[#9aa79e]">
            For authorized demonstration use only. Academic prototype — not an
            official Pakistan Police website.
          </p>
        </div>
      </section>
    </main>
  );
}
