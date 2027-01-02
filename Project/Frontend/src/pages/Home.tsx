
import { Link } from "react-router-dom";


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
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full">
      <img
        src="/images/logo.png"
  
        alt="Digital FIR Logo"
  
        className="h-full w-full object-cover"
      />
    </div>

      <div className="min-w-0">
        <div
          className={`whitespace-nowrap font-extrabold tracking-tight ${
            large ? "text-2xl" : "text-lg"
          } ${
            isDark ? "text-[#18392e]" : "text-[#F5E6C5]"
          }`}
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


function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
      <path
        d="M5 12H19M12 5L19 12L12 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7">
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

function ServiceIcon({ type }: { type: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (type === "file") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" {...common}>
        <path d="M13 3H6C4.9 3 4 3.9 4 5V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V10L13 3Z" />
        <path d="M13 3V10H20M8 14H16M8 17H14" />
      </svg>
    );
  }

  if (type === "search") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" {...common}>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="M16 16L21 21M8 10.8H13.5M10.8 8V13.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" {...common}>
      <path d="M12 2L20 5V11C20 16.5 16.5 20 12 22C7.5 20 4 16.5 4 11V5L12 2Z" />
      <path d="M8 12L11 15L16 9" />
    </svg>
  );
}

const services = [
  {
    number: "01",
    icon: "file",
    title: "Register a Complaint",
    description:
      "Submit your complaint digitally through a structured and secure reporting process.",
    link: "/register",
    action: "Get started",
  },
  {
    number: "02",
    icon: "search",
    title: "Track Your FIR",
    description:
      "Follow complaint progress, review case updates and stay informed about its status.",
    link: "/login",
    action: "Track a case",
  },
  {
    number: "03",
    icon: "shield",
    title: "Secure Case Records",
    description:
      "Explore the system's controlled-access records and document integrity verification.",
    link: "/login",
    action: "Explore portal",
  },
];

export default function Home() {
  return (
    <div className="home-page min-h-screen overflow-hidden bg-[#f5f7f3] text-[#18352c]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

        .home-page {
          font-family: 'DM Sans', sans-serif;
        }

        .home-page h1,
        .home-page h2,
        .home-page h3 {
          font-family: 'Manrope', sans-serif;
        }

        .hero-visual {
          background:
            linear-gradient(90deg, rgba(5,28,23,.88) 0%, rgba(7,35,28,.65) 52%, rgba(7,35,28,.25) 100%),
            linear-gradient(0deg, rgba(5,25,21,.25), transparent),
            url('/images/cover-image.jpg');

          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }

        /* Premium green card styling */
        .premium-green-card {
          background:
            radial-gradient(circle at 90% 5%, rgba(190, 220, 190, .16), transparent 32%),
            radial-gradient(circle at 5% 100%, rgba(202, 177, 119, .12), transparent 35%),
            linear-gradient(135deg, #174b3d 0%, #123d32 48%, #0c3028 100%);
          box-shadow: 0 22px 55px rgba(15, 55, 42, .16);
        }

        .premium-cta-card {
          background:
            radial-gradient(circle at 15% 15%, rgba(190, 220, 190, .13), transparent 35%),
            radial-gradient(circle at 90% 90%, rgba(210, 183, 124, .13), transparent 32%),
            linear-gradient(120deg, #174b3d 0%, #123d32 55%, #0d3028 100%);
          box-shadow: 0 22px 55px rgba(15, 55, 42, .15);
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

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes pulseSoft {
          0%, 100% { opacity: .65; transform: scale(.98); }
          50% { opacity: 1; transform: scale(1.03); }
        }

        .float-animation { animation: float 6s ease-in-out infinite; }
        .pulse-animation { animation: pulseSoft 3s ease-in-out infinite; }

        .service-card {
          transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease;
        }

        .service-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 55px rgba(15,55,42,.11);
          border-color: #c5a66b;
        }

        .nav-link {
          position: relative;
          transition: color .2s ease;
        }

        .nav-link:after {
          content: '';
          position: absolute;
          bottom: -7px;
          left: 0;
          width: 0;
          height: 2px;
          background: #b99553;
          transition: width .25s ease;
        }

        .nav-link:hover:after { width: 100%; }

        html { scroll-behavior: smooth; }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* Navigation */}
      <header className="relative z-30 border-b border-[#e8eee9] bg-[#fbfcf9]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
          <Link to="/" aria-label="Digital FIR homepage">
            <PoliceLogo variant="dark"/>
          </Link>

          <nav className="hidden items-center gap-9 text-sm font-semibold text-[#53665d] md:flex">
            <a href="#home" className="nav-link hover:text-[#123b32]">
              Home
            </a>
            <a href="#services" className="nav-link hover:text-[#123b32]">
              Services
            </a>
            <a href="#process" className="nav-link hover:text-[#123b32]">
              How It Works
            </a>
            <a href="#about" className="nav-link hover:text-[#123b32]">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-[#123b32] transition hover:bg-[#eff4f0] sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#123b32] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#123b32]/15 transition hover:-translate-y-0.5 hover:bg-[#1b5142] sm:px-5 sm:text-sm"
            >
              Get Started <ArrowIcon />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="hero-visual relative isolate min-h-[650px] overflow-hidden text-white lg:min-h-[700px]"
      >
        <div className="absolute inset-0 -z-10 bg-[#09281f]/20" />

        <div className="pointer-events-none absolute -right-24 top-16 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 top-28 h-72 w-72 rounded-full border border-white/10" />

        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-14 px-5 py-20 lg:min-h-[700px] lg:grid-cols-[1.15fr_.85fr] lg:px-10">
          <div className="max-w-3xl">
            <div className="animate-in inline-flex items-center gap-2 rounded-full border border-[#d4bd87]/40 bg-white/[0.08] px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#e8d6aa] backdrop-blur-md sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-[#d7bd83] pulse-animation" />
              Digital Public Service Initiative
            </div>

            <h1 className="animate-in delay-1 mt-8 text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-[66px]">
              A Smarter Way
              <br />
              to Report. <span className="text-[#d9c18c]">A Safer</span>
              <br />
              Way to Serve.
            </h1>

            <p className="animate-in delay-2 mt-7 max-w-xl text-sm leading-8 text-white/90 sm:text-base">
              A digital platform concept designed to simplify complaint
              registration, improve case visibility and strengthen the
              transparency of FIR management.
            </p>

            <div className="animate-in delay-3 mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-[#d0b477] px-7 py-4 text-sm font-extrabold text-[#17382c] shadow-xl shadow-black/15 transition hover:-translate-y-1 hover:bg-[#e0c78f]"
              >
                Register a Complaint
                <span className="transition group-hover:translate-x-1">
                  <ArrowIcon />
                </span>
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/30 bg-white/[0.08] px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/[0.16]"
              >
                Access Your Account
              </Link>
            </div>

            <div className="animate-in delay-3 mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-7">
              <div className="flex items-center gap-3">
                <ShieldIcon />
                <div>
                  <p className="text-xs font-bold">Controlled Access</p>
                  <p className="mt-1 text-[10px] text-white/55">
                    Role-based permissions
                  </p>
                </div>
              </div>

              <div className="h-9 w-px bg-white/20" />

              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
                  <path
                    d="M4 5H20V19H4V5Z M8 9H16M8 13H16M8 17H13"
                    stroke="#e5cf9d"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <div>
                  <p className="text-xs font-bold">Digital Records</p>
                  <p className="mt-1 text-[10px] text-white/55">
                    Organized case information
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hero information card */}
          <div className="animate-in delay-3 relative hidden lg:block">
            <div className="float-animation relative mx-auto max-w-[390px] rounded-[28px] border border-white/20 bg-white/[0.10] p-5 shadow-2xl shadow-black/20 backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div className="flex items-center gap-3">
                  <PoliceLogo variant="light" />
                </div>
                <span className="rounded-full border border-[#d6c18f]/30 bg-[#d6c18f]/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#ead9ae]">
                  Portal
                </span>
              </div>

              <div className="py-7">
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#d7c28e]">
                  Digital FIR System
                </p>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight">
                  Transparency.
                  <br />
                  Accountability.
                  <br />
                  Better Service.
                </h2>
                <p className="mt-4 text-xs leading-6 text-white/85">
                  A structured digital approach to complaint and case
                  management.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-black/15 p-4">
                  <div className="text-[#d7c28e]">
                    <ShieldIcon />
                  </div>
                  <p className="mt-3 text-xs font-bold">Secure Access</p>
                  <p className="mt-1 text-[10px] text-white/80">
                    Permission-based
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/15 p-4">
                  <div className="text-[#d7c28e]">
                    <ServiceIcon type="file" />
                  </div>
                  <p className="mt-3 text-xs font-bold">Case Tracking</p>
                  <p className="mt-1 text-[10px] text-white/55">
                    Progress visibility
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d1b477]/15 text-[#e5cf9d]">
                  <ShieldIcon />
                </div>
                <div>
                  <p className="text-xs font-bold">Digital Case Management</p>
                  <p className="mt-1 text-[10px] text-white/75">
                    Designed for transparency and traceability
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-white/15 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d1b477]/15 text-[#e5cf9d]">
                    <ShieldIcon />
                  </div>

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#d7c28e]">
                      Digital First
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-white">
                      Service with Integrity
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#d1b477] to-transparent" />
      </section>

      {/* Trust strip */}
      <section className="border-b border-[#e6ece7] bg-[#fbfcf9]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-7 lg:px-10">
          <div className="flex items-center gap-3">
            <div className="text-[#987b43]">
              <ShieldIcon />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#18392d]">
                Secure by Design
              </p>
              <p className="mt-1 text-[10px] text-[#829087]">
                Access-controlled system
              </p>
            </div>
          </div>

          <div className="hidden h-9 w-px bg-[#e6ece7] sm:block" />

          <div className="flex items-center gap-3">
            <div className="text-[#987b43]">
              <ServiceIcon type="file" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#18392d]">
                Digital Documentation
              </p>
              <p className="mt-1 text-[10px] text-[#829087]">
                Structured case records
              </p>
            </div>
          </div>

          <div className="hidden h-9 w-px bg-[#e6ece7] sm:block" />

          <div className="flex items-center gap-3">
            <div className="text-[#987b43]">
              <ServiceIcon type="search" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#18392d]">
                Case Traceability
              </p>
              <p className="mt-1 text-[10px] text-[#829087]">
                Workflow visibility
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 px-5 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-[#a1854d]">
              Our Digital Services
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#15392e] sm:text-4xl">
              Public Services, Simplified.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#77877d]">
              Access essential complaint and case management services through
              one organized digital platform.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {services.map((service, index) => (
              <div
                key={service.number}
                className={`service-card animate-in delay-${index + 1} group rounded-[22px] border border-[#e5ebe6] bg-[#fffefa] p-7 shadow-[0_8px_30px_rgba(20,50,35,.04)]`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ef] text-[#174737] transition group-hover:bg-[#123b32] group-hover:text-[#e6d09d]">
                    <ServiceIcon type={service.icon} />
                  </div>
                  <span className="text-sm font-extrabold text-[#9a865d]">
                    {service.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-extrabold text-[#18392e]">
                  {service.title}
                </h3>

                <p className="mt-3 min-h-[72px] text-sm leading-7 text-[#7a8980]">
                  {service.description}
                </p>

                <Link
                  to={service.link}
                  className="mt-6 inline-flex items-center gap-3 text-xs font-extrabold text-[#174737] transition group-hover:gap-4"
                >
                  {service.action}
                  <ArrowIcon />
                </Link>

                <div className="mt-7 h-[2px] w-10 rounded-full bg-[#c5a66b] transition-all group-hover:w-full" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="process"
        className="scroll-mt-20 border-y border-[#e5ebe6] bg-[#edf3ed] px-5 py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.23em] text-[#876b35]">
                Simple Process
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#15392e] sm:text-4xl">
                From Complaint
                <br />
                to Case Tracking.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-8 text-[#77877d]">
                A structured process helps citizens submit information and
                follow the progress of their complaints.
              </p>
              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#123b32] px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#1c5041]"
              >
                Start Registration <ArrowIcon />
              </Link>
            </div>

            <div className="space-y-5">
              {[
                {
                  n: "01",
                  title: "Create Your Account",
                  desc: "Register with your details to access the digital portal.",
                },
                {
                  n: "02",
                  title: "Submit Your Complaint",
                  desc: "Provide the incident information through the complaint form.",
                },
                {
                  n: "03",
                  title: "Follow Case Progress",
                  desc: "Sign in to review updates and the available case status.",
                },
              ].map((step, i) => (
                <div
                  key={step.n}
                  className="animate-in flex gap-5 rounded-2xl border border-[#e0e9e1] bg-[#fffefa] p-6 shadow-sm"
                  style={{ animationDelay: `${i * 150}ms` }}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#123b32] text-sm font-extrabold text-[#e2ca91]">
                    {step.n}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#18392e]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#7a8980]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="scroll-mt-20 px-5 py-24 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="absolute -left-4 -top-4 h-32 w-32 rounded-tl-[40px] border-l-2 border-t-2 border-[#c5a66b]" />
            <div className="premium-green-card relative overflow-hidden rounded-[26px] p-9 text-white sm:p-12">
              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />

              <div className="relative">
                <PoliceLogo large variant="light"/>
                <h3 className="mt-12 max-w-sm text-3xl font-extrabold leading-tight">
                  Building Trust Through Digital Transparency.
                </h3>
                <p className="mt-5 max-w-sm text-sm leading-7 text-white/75">
                  A technology-driven approach to organizing complaint
                  registration, FIR workflows and case records.
                </p>
                <div className="mt-8 h-px w-full bg-white/20" />
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[.2em] text-[#e4cb91]">
                  Digital FIR Management System
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[.23em] text-[#a1854d]">
              About The Platform
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#15392e] sm:text-4xl">
              Technology Supporting Better Public Service.
            </h2>
            <p className="mt-6 text-sm leading-8 text-[#77877d]">
              Digital FIR is an academic project concept designed around a
              modern digital complaint and First Information Report management
              workflow for a conceptual Pakistan Police environment.
            </p>
            <p className="mt-4 text-sm leading-8 text-[#77877d]">
              The proposed system focuses on controlled access, organized
              records, case traceability and document integrity.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#e5ebe6] bg-[#fffefa] p-5 shadow-sm">
                <p className="text-sm font-extrabold text-[#174737]">
                  Accountability
                </p>
                <p className="mt-2 text-xs leading-6 text-[#849188]">
                  Structured case workflows and activity records.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5ebe6] bg-[#fffefa] p-5 shadow-sm">
                <p className="text-sm font-extrabold text-[#174737]">
                  Transparency
                </p>
                <p className="mt-2 text-xs leading-6 text-[#849188]">
                  Clearer visibility of complaint progress.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 lg:px-10">
        <div className="premium-cta-card relative mx-auto max-w-7xl overflow-hidden rounded-[28px] px-7 py-14 text-center text-white sm:px-14">
          <div className="pointer-events-none absolute -left-20 -top-28 h-72 w-72 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-16 -bottom-32 h-80 w-80 rounded-full border border-white/[0.08]" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d5bc83]/40 bg-white/[0.08] text-[#e8d29e] shadow-inner">
              <ShieldIcon />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">
              Access the Digital FIR Portal
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75">
              Create an account or sign in to access the available digital
              complaint and case management services.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/register"
                className="rounded-xl bg-[#d2b77c] px-7 py-4 text-sm font-extrabold text-[#17382c] shadow-lg transition hover:-translate-y-1 hover:bg-[#e2ca91]"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-white/30 bg-white/[0.04] px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-[#244d40] bg-[#123b32] text-white">

        {/* Decorative background elements */}
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border border-white/[0.06]" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-[1.5fr_.7fr] lg:px-10 lg:py-16">

          {/* Branding and Description */}
          <div className="max-w-lg">
            <Link
              to="/"
              aria-label="Digital FIR homepage"
              className="inline-flex rounded-xl transition-opacity hover:opacity-85"
            >
              <PoliceLogo large variant="light" />
            </Link>

            <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
              A digital complaint and FIR management system concept
              designed to improve transparency, accountability and
              case traceability.
            </p>

            <div className="mt-7 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d0b477]/30 bg-[#d0b477]/10 text-[#d9c18c]">
                <ShieldIcon />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  Digital Service Initiative
                </p>
                <p className="mt-1 text-[10px] text-white/50">
                  Transparency through technology
                </p>
              </div>
            </div>
          </div>

          {/* Vertical Navigation */}
          <div className="md:justify-self-end md:min-w-[190px]">
            <h3 className="mb-6 text-xs font-extrabold uppercase tracking-[.2em] text-[#d5bc83]">
              Explore Portal
            </h3>

            <nav className="flex flex-col items-start gap-4 text-sm font-medium text-white/70">

              <a
                href="#home"
                className="group flex items-center gap-3 transition hover:translate-x-1 hover:text-[#e4cc96]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b99553] opacity-0 transition group-hover:opacity-100" />
                Home
              </a>

              <a
                href="#services"
                className="group flex items-center gap-3 transition hover:translate-x-1 hover:text-[#e4cc96]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b99553] opacity-0 transition group-hover:opacity-100" />
                Services
              </a>

              <a
                href="#process"
                className="group flex items-center gap-3 transition hover:translate-x-1 hover:text-[#e4cc96]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b99553] opacity-0 transition group-hover:opacity-100" />
                How It Works
              </a>

              <a
                href="#about"
                className="group flex items-center gap-3 transition hover:translate-x-1 hover:text-[#e4cc96]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b99553] opacity-0 transition group-hover:opacity-100" />
                About Us
              </a>

              <Link
                to="/login"
                className="group flex items-center gap-3 transition hover:translate-x-1 hover:text-[#e4cc96]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#b99553] opacity-0 transition group-hover:opacity-100" />
                Sign In
              </Link>

            </nav>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="relative border-t border-white/10 bg-[#0b2923]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:flex-row sm:text-left lg:px-10">

            <p className="text-[10px] leading-5 text-white/50">
              © {new Date().getFullYear()} Digital FIR Management System.
              All rights reserved.
            </p>

            <p className="text-[10px] leading-5 text-[#d5bc83]/75">
              Academic prototype — not an official Pakistan Police website.
            </p>

          </div>
        </div>
      </footer>
    </div>
  );
}
