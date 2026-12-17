import { useState, type ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Menu, WifiOff, X, AlertTriangle, RefreshCw, LogOut, LayoutDashboard, UserRound } from 'lucide-react';
import type { Role } from '../shared/types.ts';
import { currentUser, signOut, useLocal } from '../lib/accounts.ts';
import { ClayAvatarBadge, SatsMealLogoMark } from './Illustrations.tsx';

interface LayoutProps {
  path: string;
  navigate: (to: string) => void;
  online: boolean;
  activeRole: Role | null;
  error: string | null;
  onRetry: () => void;
  onResetDemo: () => void;
  resetting: boolean;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: '/sponsor', label: 'Sponsor' },
  { href: '/student', label: 'Student' },
  { href: '/vendor', label: 'Vendor' },
  { href: '/impact', label: 'Impact' },
  { href: '/faq', label: 'FAQ' },
];

export function Layout({
  path,
  navigate,
  online,
  activeRole,
  error,
  onRetry,
  onResetDemo,
  resetting,
  children,
}: LayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const user = currentUser(useLocal());
  const home = user ? (user.role === 'admin' ? '/admin' : `/${user.role}`) : '/welcome';

  useEffect(() => {
    if (!userMenu) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [userMenu]);

  const go = (to: string) => {
    setMenuOpen(false);
    setUserMenu(false);
    navigate(to);
  };

  const logout = () => {
    signOut();
    go('/welcome');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#174D36] focus:text-white focus:rounded-full"
      >
        Skip to content
      </a>

      {!online && (
        <div
          role="status"
          className="bg-[#F7931A]/20 border-b border-[#F7931A]/40 text-[#17231C] text-xs sm:text-sm py-2 px-4"
        >
          <div className="wrap flex items-center justify-center gap-2 text-center">
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Offline mode — showing last saved snapshot. Cached student vouchers remain readable.</span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur-sm border-b border-[#DCE5DB]">
        <div className="wrap h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#17231C] whitespace-nowrap shrink-0"
          >
            <SatsMealLogoMark className="w-8 h-8" />
            SatsMeal
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#17231C]/75" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = path === item.href || path.startsWith(item.href + '/');
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.href);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#174D36] border-[#174D36]'
                      : 'border-transparent hover:text-[#17231C] hover:border-[#DCE5DB]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenu}
                  onClick={() => setUserMenu((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-[#DCE5DB] bg-white pl-1 pr-3 py-1 cursor-pointer hover:bg-[#F3EFE6]"
                >
                  <ClayAvatarBadge name={user.name} tone={user.tone} role={user.role} size="sm" />
                  <span className="hidden sm:block text-xs font-bold max-w-[120px] truncate">{user.name}</span>
                </button>
                {userMenu && (
                  <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#DCE5DB] bg-white p-2 shadow-lg z-40">
                    <div className="px-3 py-2 border-b border-[#DCE5DB]/70 mb-1">
                      <p className="text-sm font-bold truncate">{user.name}</p>
                      <p className="text-xs text-[#17231C]/60 capitalize">{user.role}</p>
                    </div>
                    <button role="menuitem" type="button" onClick={() => go(home)} className="w-full flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-semibold hover:bg-[#FAF7F0] cursor-pointer">
                      <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                      Dashboard
                    </button>
                    <button role="menuitem" type="button" onClick={() => go('/account')} className="w-full flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-semibold hover:bg-[#FAF7F0] cursor-pointer">
                      <UserRound className="w-4 h-4" aria-hidden="true" />
                      Account
                    </button>
                    <button role="menuitem" type="button" onClick={logout} className="w-full flex items-center gap-2 px-3 min-h-10 rounded-xl text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer">
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button type="button" onClick={() => go('/login')} className="btn-ghost hidden sm:inline-flex">
                  Log in
                </button>
                <button type="button" onClick={() => go('/welcome')} className="btn hidden sm:inline-flex">
                  Get started
                </button>
              </>
            )}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden inline-flex items-center justify-center min-h-11 min-w-11 rounded-xl border border-[#DCE5DB] bg-white text-[#17231C] cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#DCE5DB] bg-white px-4 py-4 space-y-1"
          >
            {[
              ...NAV_ITEMS,
              ...(user
                ? [
                    { href: home, label: 'My dashboard' },
                    { href: '/account', label: 'Account' },
                  ]
                : [
                    { href: '/login', label: 'Log in' },
                    { href: '/welcome', label: 'Get started' },
                  ]),
            ].map((item) => {
              const active = path === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.href);
                  }}
                  className={`flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold ${
                    active ? 'bg-[#EEF3EC] text-[#174D36]' : 'text-[#17231C] hover:bg-[#FAF7F0]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            {user && (
              <button type="button" onClick={logout} className="flex items-center min-h-11 px-3 rounded-xl text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] w-full cursor-pointer">
                Sign out
              </button>
            )}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1 py-8 sm:py-10">
        <div className="wrap space-y-6">
          {error && (
            <div
              role="alert"
              className="card border-[#B42318]/30 bg-[#FEF3F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 text-sm text-[#7A271A]">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">Connection or request error</p>
                  <p>{error}</p>
                </div>
              </div>
              <button type="button" onClick={onRetry} className="btn-ghost text-xs">
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      <footer className="border-t border-[#DCE5DB] bg-white py-8 mt-12">
        <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between text-sm text-[#17231C]/75">
          <div className="space-y-1">
            <p className="font-bold text-[#17231C]">SatsMeal · Sandbox Demonstration</p>
            <p className="text-xs max-w-md">
              Simulated Bitcoin test sats only. No mainnet funds are collected, and iPayBTC integration remains a proposal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium">
            <a
              href="/login/admin"
              onClick={(e) => {
                e.preventDefault();
                go(user?.role === 'admin' ? '/admin' : '/login/admin');
              }}
              className="hover:text-[#17231C] underline-offset-4 hover:underline"
            >
              Admin
            </a>
            <a
              href="/login"
              onClick={(e) => {
                e.preventDefault();
                go(user ? '/account' : '/login');
              }}
              className="hover:text-[#17231C] underline-offset-4 hover:underline"
            >
              {user ? `Signed in: ${user.role}` : 'Log in'}
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                go('/privacy');
              }}
              className="hover:text-[#17231C] underline-offset-4 hover:underline"
            >
              Privacy
            </a>
            <a
              href="https://github.com/satsmeal"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#17231C] underline-offset-4 hover:underline"
            >
              GitHub
            </a>
            <a
              href="mailto:hello@satsmeal.org"
              className="hover:text-[#17231C] underline-offset-4 hover:underline"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={onResetDemo}
              disabled={resetting || !online}
              className="text-[#174D36] font-semibold hover:underline underline-offset-4 cursor-pointer disabled:opacity-40"
            >
              {resetting ? 'Resetting...' : 'Reset demo data'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
