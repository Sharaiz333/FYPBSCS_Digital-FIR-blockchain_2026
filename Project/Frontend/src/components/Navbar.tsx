import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS: Record<string, string> = {
  citizen: "Citizen",
  police_officer: "Police Officer",
  investigating_officer: "Investigating Officer",
  supervisory_officer: "Supervisory Officer",
  audit_review_officer: "Audit / Review Officer",
  admin: "System Administrator",
};

export function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate("/login"); }
  if (!auth) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b2923] text-white shadow-lg shadow-[#071f1a]/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c6ad76]/35 bg-white/5 text-[#d8c28e]">
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
              <path d="M12 2.8 19.2 5v6.1c0 4.8-3 8.1-7.2 10.1-4.2-2-7.2-5.3-7.2-10.1V5L12 2.8Z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="m8.7 11.8 2.1 2.1 4.6-4.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="min-w-0">
            <p className="truncate font-[Manrope] text-base font-extrabold tracking-tight sm:text-lg">Digital FIR</p>
            <p className="hidden text-[10px] font-semibold uppercase tracking-[0.19em] text-[#c8b783] sm:block">Pakistan Police • Secure Case Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-white">{auth.fullName}</p>
            <p className="mt-0.5 text-[11px] text-[#b5c6bd]">{ROLE_LABELS[auth.role] ?? auth.role}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c6ad76]/40 bg-[#1c5145] text-sm font-bold text-[#f0dfb4]">
            {auth.fullName?.charAt(0)?.toUpperCase() ?? "U"}
          </div>
          <button onClick={handleLogout} className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#e5eee8] transition hover:border-[#c6ad76]/60 hover:bg-white/10">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
