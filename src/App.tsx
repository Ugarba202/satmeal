import { useCallback, useEffect, useState } from 'react';
import type { AppSnapshot, Language, Role } from './shared/types.ts';
import {
  ApiError,
  fetchSnapshot,
  getCachedSnapshotLocally,
  getInMemorySession,
  resetDemoData,
  setInMemorySession,
  signInAsRole,
} from './lib/api.ts';
import { Layout } from './components/Layout.tsx';
import { LandingView } from './views/LandingView.tsx';
import { SponsorDashboardView, SponsorInvoiceView } from './views/SponsorViews.tsx';
import { StudentPortalView, StudentVoucherView } from './views/StudentViews.tsx';
import { VendorDashboardView, VendorRedeemView } from './views/VendorViews.tsx';
import { AdminView, ImpactView } from './views/AdminAndImpactViews.tsx';
import { FaqView, PrivacyView } from './views/InfoViews.tsx';
import {
  Eye,
  HandHeart,
  History,
  LayoutDashboard,
  Lock,
  Package,
  QrCode,
  Receipt,
  Settings,
  Store,
  Users,
  Utensils,
  ClipboardList,
} from 'lucide-react';
import { currentUser, resetLocal, useLocal, type AnyRole } from './lib/accounts.ts';
import { PortalShell, RoleGate, type PortalTab } from './components/PortalShell.tsx';
import { EntryView } from './views/EntryView.tsx';
import { AuthView } from './views/AuthView.tsx';
import { AccountView } from './views/AccountView.tsx';
import { SponsorHistoryView, SponsorImpactView } from './views/SponsorExtraViews.tsx';
import { StudentHistoryView, StudentVendorsView } from './views/StudentExtraViews.tsx';
import { VendorHistoryView } from './views/VendorExtraViews.tsx';
import {
  AdminAccountsView,
  AdminBundlesView,
  AdminSettingsView,
  AdminSponsorshipsView,
  AdminVouchersView,
} from './views/AdminExtraViews.tsx';
import { EmptyState } from './components/ui.tsx';

const SPONSOR_TABS: PortalTab[] = [
  { href: '/sponsor', label: 'Fund meals', icon: HandHeart },
  { href: '/sponsor/history', label: 'History', icon: Receipt },
  { href: '/sponsor/impact', label: 'Public impact', icon: Eye },
];
const STUDENT_TABS: PortalTab[] = [
  { href: '/student', label: 'Funded meals', icon: Utensils },
  { href: '/student/history', label: 'Voucher history', icon: History },
  { href: '/student/vendors', label: 'Campus vendors', icon: Store },
];
const VENDOR_TABS: PortalTab[] = [
  { href: '/vendor', label: 'Meal packages', icon: Package },
  { href: '/vendor/redeem', label: 'Scan & redeem', icon: QrCode },
  { href: '/vendor/history', label: 'History', icon: ClipboardList },
];
const ADMIN_TABS: PortalTab[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/accounts', label: 'Accounts', icon: Users },
  { href: '/admin/sponsorships', label: 'Sponsorships', icon: HandHeart },
  { href: '/admin/vouchers', label: 'Vouchers', icon: QrCode },
  { href: '/admin/packages', label: 'Meal packs', icon: Package },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(() => getCachedSnapshotLocally());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState<boolean>(() => navigator.onLine);
  const [lang, setLang] = useState<Language>('en');
  const local = useLocal();
  const user = currentUser(local);
  const activeRole: Role | null = user?.role ?? getInMemorySession()?.role ?? null;
  const [resetting, setResetting] = useState<boolean>(false);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const next = await fetchSnapshot();
      setSnapshot(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load latest SatsMeal state.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleSignIn = useCallback(async (role: Role, label?: string) => {
    await signInAsRole(role, label);
  }, []);

  const handleResetDemo = useCallback(async () => {
    setResetting(true);
    setError(null);
    try {
      const fresh = await resetDemoData();
      setSnapshot(fresh);
      setInMemorySession(null);
      resetLocal();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reset demo data.');
    } finally {
      setResetting(false);
    }
  }, []);

  const renderRoute = () => {
    if (path === '/' || path === '') {
      return <LandingView snapshot={snapshot} loading={loading} navigate={navigate} />;
    }

    if (path === '/welcome') {
      return <EntryView navigate={navigate} />;
    }

    if (path === '/login' || path === '/signup' || path.startsWith('/login/') || path.startsWith('/signup/')) {
      const mode = path.startsWith('/signup') ? 'signup' : 'login';
      const r = path.split('/')[2];
      const role: AnyRole = r === 'student' || r === 'vendor' || r === 'admin' ? r : 'sponsor';
      return (
        <AuthView
          key={`${role}-${mode}`}
          role={mode === 'signup' && role === 'admin' ? 'sponsor' : role}
          mode={mode}
          navigate={navigate}
          onAuthed={(r2, label) => handleSignIn(r2 as Role, label)}
        />
      );
    }

    if (path === '/account') {
      return <AccountView navigate={navigate} />;
    }

    const portal = (role: AnyRole, tabs: PortalTab[], node: React.ReactNode, shell = true) => {
      if (!user || user.role !== role) {
        return <RoleGate role={role} signedInAs={user?.role ?? null} navigate={navigate} />;
      }
      if (!shell) return node;
      return (
        <PortalShell
          role={role}
          path={path}
          tabs={tabs}
          navigate={navigate}
          onSessionChange={(r2, label) => void handleSignIn(r2 as Role, label)}
        >
          {node}
        </PortalShell>
      );
    };

    const sponsorProps = { snapshot, navigate };

    if (path === '/sponsor/history') return portal('sponsor', SPONSOR_TABS, <SponsorHistoryView {...sponsorProps} />);
    if (path === '/sponsor/impact') return portal('sponsor', SPONSOR_TABS, <SponsorImpactView {...sponsorProps} />);

    if (path === '/sponsor') {
      return portal(
        'sponsor',
        SPONSOR_TABS,
        <SponsorDashboardView snapshot={snapshot} loading={loading} online={online} refresh={refresh} navigate={navigate} />,
      );
    }

    if (path.startsWith('/sponsor/')) {
      const orderId = decodeURIComponent(path.slice('/sponsor/'.length));
      return portal(
        'sponsor',
        SPONSOR_TABS,
        <SponsorInvoiceView id={orderId} snapshot={snapshot} online={online} refresh={refresh} navigate={navigate} />,
      );
    }

    if (path === '/student/history') return portal('student', STUDENT_TABS, <StudentHistoryView {...sponsorProps} />);
    if (path === '/student/vendors') return portal('student', STUDENT_TABS, <StudentVendorsView {...sponsorProps} />);

    if (path === '/student') {
      return portal(
        'student',
        STUDENT_TABS,
        <StudentPortalView
          snapshot={snapshot}
          loading={loading}
          online={online}
          lang={lang}
          setLang={setLang}
          refresh={refresh}
          navigate={navigate}
        />,
      );
    }

    if (path.startsWith('/student/voucher/')) {
      const voucherId = decodeURIComponent(path.slice('/student/voucher/'.length));
      return portal(
        'student',
        STUDENT_TABS,
        <StudentVoucherView id={voucherId} online={online} lang={lang} setLang={setLang} navigate={navigate} />,
        false,
      );
    }

    const vendorProps = {
      lockedKitchen: user?.role === 'vendor' ? user.kitchenId : undefined,
      approved: user?.role !== 'vendor' || user.status === 'approved',
    };

    if (path === '/vendor') {
      return portal(
        'vendor',
        VENDOR_TABS,
        <VendorDashboardView snapshot={snapshot} online={online} refresh={refresh} navigate={navigate} {...vendorProps} />,
      );
    }

    if (path === '/vendor/redeem') {
      return portal(
        'vendor',
        VENDOR_TABS,
        <VendorRedeemView snapshot={snapshot} online={online} refresh={refresh} navigate={navigate} {...vendorProps} />,
      );
    }

    if (path === '/vendor/history') {
      return portal(
        'vendor',
        VENDOR_TABS,
        <VendorHistoryView snapshot={snapshot} kitchenId={vendorProps.lockedKitchen ?? 'kitchen-a'} navigate={navigate} />,
      );
    }

    if (path === '/impact') {
      if (!local.settings.allowPublicImpactView && user?.role !== 'admin') {
        return (
          <EmptyState
            icon={Lock}
            title="Public impact page is off"
            body="A program admin has turned off the public impact view. Sponsors can still preview it inside their portal."
            action={
              <button type="button" className="btn" onClick={() => navigate('/')}>
                Return home
              </button>
            }
          />
        );
      }
      return <ImpactView snapshot={snapshot} loading={loading} navigate={navigate} />;
    }

    if (path === '/admin') {
      return portal('admin', ADMIN_TABS, <AdminView snapshot={snapshot} online={online} refresh={refresh} />);
    }
    if (path === '/admin/accounts') return portal('admin', ADMIN_TABS, <AdminAccountsView />);
    if (path === '/admin/sponsorships') return portal('admin', ADMIN_TABS, <AdminSponsorshipsView snapshot={snapshot} />);
    if (path === '/admin/vouchers') return portal('admin', ADMIN_TABS, <AdminVouchersView snapshot={snapshot} />);
    if (path === '/admin/packages') return portal('admin', ADMIN_TABS, <AdminBundlesView />);
    if (path === '/admin/settings') return portal('admin', ADMIN_TABS, <AdminSettingsView />);

    if (path === '/faq') {
      return <FaqView navigate={navigate} />;
    }

    if (path === '/privacy') {
      return <PrivacyView />;
    }

    return (
      <div className="card max-w-md mx-auto text-center space-y-4">
        <h1>Page not found</h1>
        <p className="text-sm text-[#17231C]/75">The requested SatsMeal route does not exist.</p>
        <button type="button" onClick={() => navigate('/')} className="btn">
          Return home
        </button>
      </div>
    );
  };

  return (
    <Layout
      path={path}
      navigate={navigate}
      online={online}
      activeRole={activeRole}
      error={error}
      onRetry={() => void refresh()}
      onResetDemo={() => void handleResetDemo()}
      resetting={resetting}
    >
      {renderRoute()}
    </Layout>
  );
}
