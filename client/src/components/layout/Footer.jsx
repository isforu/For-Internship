import { Link } from 'react-router-dom';
import { ShieldCheck, Info } from 'lucide-react';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300">
      {/* Transparency banner inside footer */}
      <div className="border-b border-white/10 bg-navy-800/70">
        <div className="container-app flex flex-col gap-2 py-4 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-300 sm:mt-0" />
            <p className="leading-relaxed">
              <span className="font-semibold text-white">Transparency Notice:</span> All INTERNIQO
              internships are <span className="font-semibold text-white">unpaid</span> (no stipend).
              A clearly disclosed certificate fee applies only after completing all mandatory tasks,
              and final issuance requires verified payment plus admin approval.
            </p>
          </div>
          <Link
            to="/terms-and-conditions"
            className="shrink-0 font-semibold text-blue-300 underline-offset-4 hover:text-white hover:underline"
          >
            Read Policy
          </Link>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="container-app grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Learn. Build. Submit. Achieve. A task-based internship and certification portal helping
            students practice real-world engineering, receive structured reviews, and earn publicly
            verifiable completion credentials.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Public QR-enabled certificate verification</span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Platform
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/" className="text-slate-400 transition hover:text-white">Home</Link></li>
            <li><Link to="/internships" className="text-slate-400 transition hover:text-white">Explore Internships</Link></li>
            <li><Link to="/how-it-works" className="text-slate-400 transition hover:text-white">How It Works</Link></li>
            <li><Link to="/verify-certificate" className="text-slate-400 transition hover:text-white">Verify Certificate</Link></li>
            <li><Link to="/about" className="text-slate-400 transition hover:text-white">About Us</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Popular Domains
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/internships?domain=Full+Stack+Development" className="text-slate-400 transition hover:text-white">
                Full Stack Development
              </Link>
            </li>
            <li>
              <Link to="/internships?domain=Frontend+Development" className="text-slate-400 transition hover:text-white">
                Frontend Development
              </Link>
            </li>
            <li>
              <Link to="/internships?domain=Backend+Development" className="text-slate-400 transition hover:text-white">
                Backend Development
              </Link>
            </li>
            <li>
              <Link to="/internships?domain=Data+Analytics" className="text-slate-400 transition hover:text-white">
                Data Analytics
              </Link>
            </li>
            <li>
              <Link to="/internships?domain=UI%2FUX+Design" className="text-slate-400 transition hover:text-white">
                UI/UX Design
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Support & Legal
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/faq" className="text-slate-400 transition hover:text-white">FAQs</Link></li>
            <li><Link to="/contact" className="text-slate-400 transition hover:text-white">Contact Support</Link></li>
            <li><Link to="/privacy-policy" className="text-slate-400 transition hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="text-slate-400 transition hover:text-white">Terms & Conditions</Link></li>
            <li><Link to="/refund-policy" className="text-slate-400 transition hover:text-white">Refund Policy</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="border-t border-white/10">
        <div className="container-app flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} INTERNIQO. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Not a degree-granting or accredited institution. Task-based project learning platform.
          </p>
        </div>
      </div>
    </footer>
  );
}
