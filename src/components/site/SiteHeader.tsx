'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, ChevronDown, LayoutDashboard, Mail, Menu, Phone, X } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { site } from '@/content/site';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';

interface MenuLink {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

const LINKS: MenuLink[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About Us',
    href: '/about',
    children: [
      { label: 'About CADD Software', href: '/about' },
      { label: 'Our Training Methodology', href: '/training-methodology' },
    ],
  },
  { label: 'Courses', href: '/courses' },
  { label: 'Programs', href: '/programs' },
  { label: 'Franchise', href: '/franchise' },
  { label: 'Career', href: '/career' },
  { label: 'Verification', href: '/verification' },
  { label: 'Contact', href: '/contact' },
];

/** Red contact bar, then a sticky white header: logo, links, course button on the right. */
export function SiteHeader() {
  const pathname = usePathname();
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const isMenuActive = (l: MenuLink) =>
    isActive(l.href) || Boolean(l.children?.some((c) => isActive(c.href)));

  const accountHref = user ? (isAdmin ? '/admin' : '/dashboard') : '/login';

  return (
    <>
      <div className="bg-brand-700 text-white">
        <div className="mx-auto flex min-h-10 max-w-[1280px] flex-wrap items-center justify-center gap-x-6 gap-y-1 px-5 py-2 text-[12.5px] font-medium sm:px-8 md:justify-between">
          <p className="flex flex-wrap items-center justify-center gap-x-2">
            <Phone size={13} aria-hidden />
            {site.phones.map((p, i) => (
              <span key={p} className="flex gap-x-2">
                {i > 0 && <span aria-hidden>/</span>}
                <a href={`tel:${p.replace(/[^+\d]/g, '')}`} className="hover:underline">
                  {p}
                </a>
              </span>
            ))}
            <span className="hidden sm:inline">({site.phoneHours})</span>
          </p>
          <p className="hidden items-center gap-6 md:flex">
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:underline">
              <Mail size={13} aria-hidden /> {site.email}
            </a>
            <span className="hidden items-center gap-2 lg:flex">
              <BadgeCheck size={14} aria-hidden /> {site.certification}
            </span>
          </p>
        </div>
      </div>
      <header
        className={cn(
          'sticky top-0 z-50 border-b bg-white/95 backdrop-blur-xl transition-shadow',
          scrolled ? 'border-slate-200 shadow-[0_6px_24px_-12px_rgba(30,30,30,.22)]' : 'border-transparent',
        )}
      >
        <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
          <Logo />

          <nav className="hidden items-center gap-0.5 xl:flex">
            {LINKS.map((l) => (
              <div key={l.href} className="group relative">
                <Link
                  href={l.href}
                  className={cn(
                    'flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[14px] font-medium transition',
                    isMenuActive(l)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )}
                >
                  {l.label}
                  {l.children && <ChevronDown size={14} aria-hidden />}
                </Link>
                {l.children && (
                  <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <div className="w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft">
                      {l.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          className={cn(
                            'block rounded-lg px-3 py-2.5 text-[14px] font-medium transition hover:bg-brand-50 hover:text-brand-700',
                            isActive(c.href) ? 'text-brand-700' : 'text-slate-700',
                          )}
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <Link
              href={accountHref}
              className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {user && <LayoutDashboard size={16} />}
              {user ? 'Dashboard' : 'Sign In'}
            </Link>
            <Link
              href="/courses"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-[14px] font-semibold text-white shadow-lift transition hover:bg-brand-700"
            >
              Browse Courses <ArrowRight size={15} />
            </Link>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700 xl:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {open && (
          <div className="max-h-[calc(100vh-80px)] overflow-y-auto border-t border-slate-200 bg-white px-5 pb-6 pt-3 xl:hidden">
            <nav className="grid gap-1">
              {LINKS.flatMap((l) => l.children ?? [l]).map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    'rounded-xl px-4 py-3 text-[15px] font-medium',
                    isActive(l.href) ? 'bg-brand-50 text-brand-700' : 'text-slate-700',
                  )}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href={accountHref}
                className="rounded-xl border border-slate-300 py-3 text-center text-[14px] font-semibold text-slate-800"
              >
                {user ? 'Dashboard' : 'Sign In'}
              </Link>
              <Link
                href="/courses"
                className="rounded-xl bg-brand-600 py-3 text-center text-[14px] font-semibold text-white"
              >
                Browse Courses
              </Link>
            </div>
            <a
              href={`tel:${site.phones[0].replace(/[^+\d]/g, '')}`}
              className="mt-4 flex items-center justify-center gap-2 text-[13px] text-slate-500"
            >
              <Phone size={14} /> {site.phones[0]}
            </a>
          </div>
        )}
      </header>
    </>
  );
}
