import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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
        className={`shrink-0 object-contain ${
          large ? "h-16 w-16" : "h-12 w-12"
        }`}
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

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true">
      <path
        d="M12 2L20 5V11C20 16.5 16.5 20 12 22C7.5 20 4 16.5 4 11V5L12 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 12L11 15L16.5 9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-7 w-7"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13 3H6C4.9 3 4 3.9 4 5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V10L13 3Z" />
      <path d="M13 3V10H20M8 14H16M8 17H14" />
    </svg>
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

const fieldClass =
  "w-full rounded-xl border border-[#dfe7e1] bg-[#fbfcf9] px-4 py-3.5 text-sm text-[#18352c] placeholder:text-[#9aa79e] outline-none transition focus:border-[#c5a66b] focus:bg-white focus:ring-4 focus:ring-[#c5a66b]/15";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setIsSubmitting(true);
    try { await login(username, password); navigate("/"); }
    catch (err: any) {
      const status = err?.response?.status; const detail = err?.response?.data?.detail;
      if (status === 401) setError("Invalid username or password.");
      else if (status === 403) setError(typeof detail === "string" ? detail : "Your account is awaiting verification or access has been denied.");
      else setError(typeof detail === "string" ? detail : "Cannot reach the server. Please try again.");
    } finally { setIsSubmitting(false); }
  };

  return (
    <main className="login-page grid min-h-screen bg-[#f5f7f3] text-[#18352c] lg:grid-cols-[1.05fr_0.95fr]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        .login-page {
          font-family: 'DM Sans', sans-serif;
        }

        .login-page h1,
        .login-page h2,
        .login-page h3 {
          font-family: 'Manrope', sans-serif;
        }

        /* Background picture: put your image at /public/images/login-bg.jpg.
           If it is missing, the home page cover image is used as a fallback. */
        .login-visual {
          background:
            linear-gradient(90deg, rgba(5,28,23,.88) 0%, rgba(7,35,28,.68) 55%, rgba(7,35,28,.38) 100%),
            linear-gradient(0deg, rgba(5,25,21,.45), transparent),
            url('/images/login-bg.jpg'),
            url('/images/cover-image.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }

        .animate-in {
          animation: fadeUp .85s cubic-bezier(.2,.7,.2,1) both;
        }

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
      <section className="login-visual relative isolate hidden overflow-hidden px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="pointer-events-none absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-16 top-[30%] h-[390px] w-[390px] rounded-full border border-[#d4bd87]/20" />

        <Link to="/" aria-label="Digital FIR homepage" className="relative w-fit">
          <PoliceLogo variant="light" />
        </Link>

        <div className="relative max-w-lg">
          <div className="animate-in inline-flex items-center gap-2 rounded-full border border-[#d4bd87]/40 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#e8d6aa] backdrop-blur-md">
            <span className="pulse-animation h-2 w-2 rounded-full bg-[#d7bd83]" />
            Secure Citizen Portal
          </div>

          <h1 className="animate-in delay-1 mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-5xl">
            Your Complaint.
            <br />
            Your Case. <span className="text-[#d9c18c]">Always</span>
            <br />
            Within Reach.
          </h1>

          <p className="animate-in delay-2 mt-6 max-w-md text-sm leading-8 text-white/90">
            Sign in to register complaints, follow FIR progress and review case
            updates through a secure, permission-based digital portal.
          </p>

          <div className="animate-in delay-3 mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-7">
            <div className="flex items-center gap-3">
              <div className="text-[#e5cf9d]">
                <ShieldIcon />
              </div>
              <div>
                <p className="text-xs font-bold">Controlled Access</p>
                <p className="mt-1 text-[10px] text-white/55">
                  Role-based permissions
                </p>
              </div>
            </div>

            <div className="h-9 w-px bg-white/20" />

            <div className="flex items-center gap-3">
              <div className="text-[#e5cf9d]">
                <FileIcon />
              </div>
              <div>
                <p className="text-xs font-bold">Digital Records</p>
                <p className="mt-1 text-[10px] text-white/55">
                  Organized case information
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-[11px] text-white/60">
          Academic prototype • Demonstration environment
        </p>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#d1b477] to-transparent" />
      </section>

      {/* Right form panel */}
      <section className="relative flex items-center justify-center px-5 py-12 sm:px-10">
        <Link
          to="/"
          className="absolute left-5 top-6 inline-flex items-center gap-2 text-xs font-bold text-[#53665d] transition hover:text-[#123b32] sm:left-10"
        >
          <ArrowLeftIcon /> Back to home
        </Link>

        <div className="w-full max-w-md">
          <div className="mb-8 mt-8 lg:hidden">
            <Link to="/" aria-label="Digital FIR homepage" className="inline-block">
              <PoliceLogo variant="dark" />
            </Link>
          </div>

          <div className="animate-in rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-7 shadow-[0_8px_30px_rgba(20,50,35,.06)] sm:p-9">
            <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-[#a1854d]">
              Welcome back
            </p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#15392e]">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#77877d]">
              Use your registered username and password to access your
              complaints and case updates.
            </p>

            <div className="mt-6 h-[2px] w-10 rounded-full bg-[#c5a66b]" />

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-xs font-bold text-[#41584b]">
                  Username
                </label>
                <input
                  id="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={fieldClass}
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-xs font-bold text-[#41584b]">
                  Password
                </label>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={fieldClass}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#718178]">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 rounded border-[#cad6cd] accent-[#123b32]"
                />{" "}
                Show password
              </label>

              {error && (
                <div
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-[#123b32] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142] disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {isSubmitting ? "Signing in…" : "Sign in securely"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#75847b]">
              New citizen?{" "}
              <Link to="/register" className="font-bold text-[#8a703f] hover:underline">
                Create an account
              </Link>
            </p>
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