import { Link } from "react-router-dom";

function ShieldMark({ large = false }: { large?: boolean }) {
  return (
    <div className={`${large ? "h-16 w-16" : "h-11 w-11"} flex shrink-0 items-center justify-center rounded-2xl border border-[#c5a86a]/45 bg-[#173d33] text-[#e2c98e] shadow-lg shadow-[#09251e]/20`}>
      <svg viewBox="0 0 48 48" fill="none" className={large ? "h-10 w-10" : "h-7 w-7"} aria-hidden="true">
        <path d="M24 4.5 39 9v12.2c0 10.1-6.1 17.1-15 22.3C15.1 38.3 9 31.3 9 21.2V9l15-4.5Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M24 13v19M15 22.5h18M18.2 17.2h11.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="24" cy="22.5" r="4.2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </div>
  );
}

const services = [
  { number: "01", title: "Submit a complaint", text: "Report an incident through a guided digital process, with the details needed for an initial review.", icon: "document" },
  { number: "02", title: "Track your application", text: "Follow complaint progress and review status updates through your secure account.", icon: "search" },
  { number: "03", title: "Verify a record", text: "Use the portal's verification workflow to check the status and integrity details of a record.", icon: "shield" },
];

function ServiceIcon({ type }: { type: string }) {
  if (type === "document") return <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 3.8h7l4 4v12.4H7a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2Z"/><path d="M14 3.8v4h4M8.5 12h7M8.5 15.5h7" strokeLinecap="round"/></svg>;
  if (type === "search") return <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2M8.2 10.8h5.2M10.8 8.2v5.2" strokeLinecap="round"/></svg>;
  return <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m12 2.8 7 2.3v6c0 4.7-2.8 7.8-7 10.1-4.2-2.3-7-5.4-7-10.1v-6l7-2.3Z"/><path d="m8.8 11.8 2.1 2.1 4.4-4.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f8f5] text-[#1d302a]">
      <div className="bg-[#102e27] text-[#dce6df]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 text-[10px] font-semibold tracking-[0.13em] sm:px-8 sm:text-[11px]">
          <span className="uppercase">Digital public service portal</span>
          <span className="hidden items-center gap-2 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#c6ad76]" /> Secure access · Service information</span>
          <span className="uppercase">English</span>
        </div>
      </div>

      <header className="relative z-10 border-b border-[#e6e9e3] bg-white/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3 no-underline">
            <ShieldMark />
            <span className="min-w-0">
              <span className="block font-[Manrope] text-[17px] font-extrabold leading-tight tracking-[-0.04em] text-[#17372e] sm:text-xl">Digital FIR</span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.15em] text-[#78877e] sm:text-[10px]">Pakistan Police · Case Management Portal</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#52645b] lg:flex" aria-label="Main navigation">
            <a href="#home" className="transition hover:text-[#a17d3e]">Home</a>
            <a href="#services" className="transition hover:text-[#a17d3e]">Online services</a>
            <a href="#process" className="transition hover:text-[#a17d3e]">How it works</a>
            <a href="#about" className="transition hover:text-[#a17d3e]">About the portal</a>
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link to="/login" className="rounded-lg px-3 py-2.5 text-xs font-bold text-[#24463a] transition hover:bg-[#f1f4ef] sm:px-4 sm:text-sm">Sign in</Link>
            <Link to="/register" className="rounded-lg bg-[#173d33] px-3.5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#173d33]/15 transition hover:bg-[#245444] sm:px-5 sm:text-sm">Create account</Link>
          </div>
        </div>
      </header>

      <main>
        <section id="home" className="relative isolate border-b border-[#e6e9e3]">
          <div className="absolute inset-0 -z-20 bg-[linear-gradient(112deg,#f5f7f2_0%,#edf2eb_55%,#e3ebe3_100%)]" />
          <div className="absolute right-0 top-0 -z-10 h-full w-[48%] opacity-60" style={{ backgroundImage: "radial-gradient(ellipse at 70% 35%, rgba(194,169,111,.24), transparent 55%), linear-gradient(135deg, transparent 35%, rgba(18,59,50,.05))" }} />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-24">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#c8b98f]/55 bg-white/75 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#806b3f] shadow-sm sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a88a4d]" /> A digital channel for public service
              </div>
              <h1 className="max-w-2xl font-[Manrope] text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.055em] text-[#17372e] sm:text-5xl lg:text-[3.65rem]">
                A simpler way to <span className="text-[#9a7a43]">report</span>, track and manage complaints.
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-[#63736a] sm:text-base sm:leading-8">
                The Digital FIR portal provides a structured online channel for submitting complaints and following their progress, with secure access to the relevant case information.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to="/register" className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#173d33] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#173d33]/15 transition hover:-translate-y-0.5 hover:bg-[#245444]">
                  Register a complaint <span aria-hidden="true">→</span>
                </Link>
                <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#cbd6cd] bg-white/80 px-6 py-4 text-sm font-bold text-[#25483b] transition hover:border-[#9cae9f] hover:bg-white">
                  Access your account
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#d9e1d9] pt-6 text-[11px] font-semibold text-[#718077]">
                <span className="inline-flex items-center gap-2"><svg viewBox="0 0 20 20" className="h-4 w-4 text-[#9a7a43]" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 2.5 16 4.5v5.1c0 3.9-2.4 6.5-6 8.4-3.6-1.9-6-4.5-6-8.4V4.5l6-2Z"/><path d="m7.2 9.8 1.8 1.8 3.8-3.9"/></svg> Role-based access</span>
                <span className="inline-flex items-center gap-2"><svg viewBox="0 0 20 20" className="h-4 w-4 text-[#9a7a43]" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="8.5" width="12" height="9" rx="1.5"/><path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5"/></svg> Secure sign-in</span>
                <span className="inline-flex items-center gap-2"><svg viewBox="0 0 20 20" className="h-4 w-4 text-[#9a7a43]" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 1.5" strokeLinecap="round"/></svg> Case status updates</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[510px]">
              <div className="absolute -right-7 -top-8 h-40 w-40 rounded-full border border-[#c4ad7b]/35" />
              <div className="absolute -bottom-8 -left-8 h-44 w-44 rounded-full border border-[#8da99a]/35" />
              <div className="relative overflow-hidden rounded-[1.65rem] border border-white/80 bg-[#12372e] p-5 shadow-[0_28px_80px_-32px_rgba(12,43,34,.55)] sm:p-7">
                <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.22) 1px, transparent 1px)", backgroundSize: "34px 34px" }} />
                <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-[#d5c08e]/20" />
                <div className="relative">
                  <div className="flex items-center justify-between border-b border-white/15 pb-5">
                    <div className="flex items-center gap-3"><ShieldMark large /><div><p className="text-[10px] font-bold uppercase tracking-[.19em] text-[#d8c99f]">Digital FIR</p><p className="mt-1 text-sm font-bold text-white">Public service portal</p></div></div>
                    <span className="rounded-full border border-[#d3c18e]/30 bg-white/5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#e4d5ad]">Secure portal</span>
                  </div>
                  <div className="py-8 text-center">
                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#d3bd86]/45 bg-[#ffffff08] shadow-[0_0_0_10px_rgba(255,255,255,.025)]">
                      <svg viewBox="0 0 100 100" className="h-[84px] w-[84px]" fill="none" aria-hidden="true">
                        <circle cx="50" cy="50" r="43" stroke="#d5c18f" strokeWidth="1.2" />
                        <circle cx="50" cy="50" r="36" stroke="#d5c18f" strokeOpacity=".45" strokeDasharray="2 3" />
                        <path d="M50 20 70 26v17c0 15-8 25-20 32-12-7-20-17-20-32V26l20-6Z" stroke="#e2cf9d" strokeWidth="2" />
                        <path d="M50 32v29M38 45h24" stroke="#e2cf9d" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="50" cy="45" r="6" stroke="#e2cf9d" strokeWidth="1.5" />
                      </svg>
                    </div>
                    <p className="mt-6 text-[10px] font-bold uppercase tracking-[.22em] text-[#d4c28f]">Public access</p>
                    <h2 className="mt-2 font-[Manrope] text-2xl font-bold tracking-tight text-white">Your report. Your reference.</h2>
                    <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-[#c0d0c6]">A clear digital route to submit a complaint and follow its progress.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-white/[.07] p-4"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#b8c9bd]">For citizens</p><p className="mt-2 text-sm font-bold text-white">Submit & track</p></div>
                    <div className="rounded-xl border border-white/10 bg-white/[.07] p-4"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#b8c9bd]">For authorized staff</p><p className="mt-2 text-sm font-bold text-white">Review & manage</p></div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-[9px] font-semibold uppercase tracking-[.13em] text-[#aebfb4]"><span>Digital case workflow</span><span>Pakistan · Prototype</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#9a7a43]">Online services</p><h2 className="mt-3 font-[Manrope] text-3xl font-extrabold tracking-[-.045em] text-[#1b382f] sm:text-4xl">Public services, made clearer.</h2></div>
            <p className="max-w-md text-sm leading-7 text-[#718077]">Access the main services through one portal. Sign in to use services associated with your account and assigned permissions.</p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {services.map((service) => <article key={service.number} className="group rounded-2xl border border-[#e3e9e2] bg-white p-6 shadow-[0_8px_28px_-22px_rgba(21,54,43,.28)] transition duration-200 hover:-translate-y-1 hover:border-[#c7d5c9] hover:shadow-[0_18px_38px_-24px_rgba(21,54,43,.3)]">
              <div className="flex items-center justify-between"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf3ed] text-[#315d49] transition group-hover:bg-[#173d33] group-hover:text-white"><ServiceIcon type={service.icon} /></div><span className="font-[Manrope] text-xs font-extrabold tracking-[.14em] text-[#b2a37e]">{service.number}</span></div>
              <h3 className="mt-6 font-[Manrope] text-lg font-extrabold tracking-[-.025em] text-[#213d32]">{service.title}</h3><p className="mt-3 text-sm leading-7 text-[#718077]">{service.text}</p>
              <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-[#315b47] transition group-hover:gap-3">Continue <span aria-hidden="true">→</span></Link>
            </article>)}
          </div>
        </section>

        <section id="process" className="border-y border-[#e5e9e2] bg-[#eef2ec]">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[.8fr_1.2fr] md:items-center sm:py-20">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#9a7a43]">How it works</p><h2 className="mt-3 font-[Manrope] text-3xl font-extrabold leading-tight tracking-[-.045em] text-[#1b382f]">A guided process from submission to review.</h2><p className="mt-4 text-sm leading-7 text-[#718077]">The portal organizes the information you provide and makes relevant progress updates available through your account.</p></div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[{n:"01",t:"Create an account",d:"Register with your details and sign in securely."},{n:"02",t:"Submit information",d:"Complete the complaint form with incident details."},{n:"03",t:"Follow progress",d:"Check available status updates in your account."}].map((step) => <div key={step.n} className="rounded-xl border border-[#dfe6dd] bg-white p-5"><span className="font-[Manrope] text-xs font-extrabold tracking-[.15em] text-[#a78a51]">STEP {step.n}</span><h3 className="mt-4 text-sm font-extrabold text-[#244337]">{step.t}</h3><p className="mt-2 text-xs leading-6 text-[#7a887f]">{step.d}</p></div>)}
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <div className="flex flex-col gap-5 rounded-2xl border border-[#e4e9e2] bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4"><ShieldMark /><div><h2 className="font-[Manrope] text-lg font-extrabold text-[#1b382f]">A structured digital case portal</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#718077]">Designed to support complaint intake, case tracking and role-based review through a single interface.</p></div></div>
            <Link to="/login" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#cbd6cd] px-5 py-3 text-xs font-extrabold text-[#24483a] transition hover:bg-[#f4f7f3]">Go to portal <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>

      <footer className="bg-[#102e27] text-[#c4d1c8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3"><ShieldMark /><div><p className="text-sm font-extrabold text-white">Digital FIR</p><p className="mt-1 text-[10px] text-[#9eb0a4]">Digital complaint and case management portal</p></div></div>
          <p className="max-w-xl text-[10px] leading-5 text-[#9eb0a4]">Academic prototype for demonstration purposes. This portal is not a live Pakistan Police service and must not be used to submit real complaints or personal information.</p>
          <p className="text-[10px] text-[#9eb0a4]">© 2026 Digital FIR Prototype</p>
        </div>
      </footer>
    </div>
  );
}
