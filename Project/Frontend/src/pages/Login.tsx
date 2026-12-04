import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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
    <main className="grid min-h-screen bg-[#f3f6f3] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#0b2923] px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full border border-white/[0.08]" />
        <div className="absolute -right-16 top-[30%] h-[390px] w-[390px] rounded-full border border-[#c6ad76]/20" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c6ad76]/40 text-[#d8c28e]">⬡</div>
          <div><p className="font-[Manrope] text-lg font-extrabold">Digital FIR</p><p className="text-[10px] uppercase tracking-[0.2em] text-[#c8b783]">Pakistan Police</p></div>
        </div>
        <div className="relative max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d4c18e]">Secure case management</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.15] xl:text-5xl">Accountability at every step.</h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#c3d1c8]">A role-based digital portal concept for complaint intake, verification and auditable case workflows.</p>
          <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-6 text-xs text-[#b5c7bc]"><span className="h-2 w-2 rounded-full bg-[#c6ad76]" /> Permissioned access • Integrity-focused design</div>
        </div>
        <p className="relative text-[11px] text-[#82998d]">Academic prototype • Demonstration environment</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><p className="font-[Manrope] text-xl font-extrabold text-[#0b2923]">Digital FIR</p><p className="eyebrow mt-1">Pakistan Police • Secure Portal</p></div>
          <div className="panel p-7 shadow-soft sm:p-9">
            <p className="eyebrow">Welcome back</p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#15392d]">Sign in to your account</h2>
            <p className="mt-2 text-sm leading-6 text-[#7c8b82]">Enter your registered credentials to continue.</p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div><label htmlFor="username" className="mb-2 block text-xs font-bold text-[#41584b]">Username</label><input id="username" autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} className="field-control" placeholder="Enter your username" required /></div>
              <div><label htmlFor="password" className="mb-2 block text-xs font-bold text-[#41584b]">Password</label><input id="password" type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="field-control" placeholder="Enter your password" required /></div>
              <label className="flex items-center gap-2 text-xs text-[#718178]"><input type="checkbox" checked={showPassword} onChange={e=>setShowPassword(e.target.checked)} className="h-4 w-4 rounded border-[#cad6cd] accent-[#123b32]" /> Show password</label>
              {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</div>}
              <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-[#123b32] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:bg-[#0b2923] disabled:opacity-50">{isSubmitting?"Signing in…":"Sign in securely"}</button>
            </form>
            <p className="mt-7 text-center text-sm text-[#75847b]">New citizen? <Link to="/register" className="font-bold text-[#8a703f] hover:underline">Create an account</Link></p>
          </div>
          <p className="mt-5 text-center text-[11px] text-[#9aa79e]">For authorized demonstration use only.</p>
        </div>
      </section>
    </main>
  );
}
