import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { footerNav } from '@/content/nav';
import { site } from '@/content/site';
import { fetchPrograms } from '@/lib/programs';
import { Logo } from './Logo';

export async function Footer() {
  const year = new Date().getFullYear();
  const programs = await fetchPrograms();
  const [company, ...rest] = footerNav;
  const columns = [
    company,
    {
      title: 'Programs',
      links: programs.map((p) => ({ label: p.name, href: `/programs/${p.slug}` })),
    },
    ...rest,
  ];

  return (
    <footer className="border-t-4 border-brand-600 bg-ink-900 text-slate-400">
      <div className="container py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo light large />
            <h3 className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-400">
              Who We Are
            </h3>
            <p className="mt-3 max-w-sm text-[13.5px] leading-relaxed">{site.whoWeAre}</p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-400">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link prefetch={false}
                      href={l.href}
                      className="link-underline text-[13.5px] transition hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 border-t border-slate-800 pt-10 sm:grid-cols-3">
          <div className="flex gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-brand-400" />
            <div className="text-[13.5px] leading-relaxed">
              <p className="font-semibold text-slate-200">Address:</p>
              <p>{site.address.line2}</p>
              <p>{site.address.city}</p>
              <p>
                {site.address.state}-{site.address.pin}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Phone size={18} className="mt-0.5 shrink-0 text-brand-400" />
            <div className="text-[13.5px] leading-relaxed">
              <p className="font-semibold text-slate-200">Mobile:</p>
              {site.phones.map((p) => (
                <a
                  key={p}
                  href={`tel:${p.replace(/[^+\d]/g, '')}`}
                  className="block transition hover:text-white"
                >
                  {p}
                </a>
              ))}
              <p className="mt-1 text-xs text-slate-400">{site.phoneHours}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Mail size={18} className="mt-0.5 shrink-0 text-brand-400" />
            <div className="text-[13.5px] leading-relaxed">
              <p className="font-semibold text-slate-200">Email:</p>
              <a href={`mailto:${site.email}`} className="break-all transition hover:text-white">
                {site.email}
              </a>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-slate-800 pt-8 text-[12.5px] leading-relaxed text-slate-400">
          {site.footerNote}
        </p>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <p className="sm:text-right">
            {site.registrations} {site.certification}.
          </p>
        </div>
      </div>
    </footer>
  );
}
