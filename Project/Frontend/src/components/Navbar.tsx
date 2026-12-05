import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS: Record<string, string> = {
  citizen: "Citizen",
  police_officer: "Police Officer",
  investigating_officer: "Investigating Officer",
  supervisory_officer: "Supervisory Officer",
  audit_review_officer: "Audit / Review Officer",
  admin: "System Administrator",
};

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

export function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() {
    logout();
    navigate("/login");
  }
  if (!auth) return null;

  return (
    <header className="app-navbar sticky top-0 z-30 border-b border-[#e8eee9] bg-[#fbfcf9]/95 backdrop-blur-xl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        .app-navbar { font-family: 'DM Sans', sans-serif; }
      `}</style>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link to="/" aria-label="Digital FIR homepage" className="min-w-0">
          <PoliceLogo variant="dark" />
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-[#18392e]">{auth.fullName}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#987b43]">
              {ROLE_LABELS[auth.role] ?? auth.role}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c5a66b]/50 bg-[#123b32] text-sm font-extrabold text-[#e6d09d] shadow-lg shadow-[#123b32]/15">
            {auth.fullName?.charAt(0)?.toUpperCase() ?? "U"}
          </div>
          <button
            onClick={handleLogout}
            className="rounded-xl bg-[#123b32] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142]"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
