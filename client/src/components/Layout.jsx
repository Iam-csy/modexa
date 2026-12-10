import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Boxes, GitCompare, Calculator, Building2, Menu, X } from 'lucide-react';
import { useComparison } from '../context/ComparisonContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/models', label: 'Explore models', icon: Boxes },
  { to: '/compare', label: 'Compare', icon: GitCompare },
  { to: '/simulator', label: 'Cost simulator', icon: Calculator },
  { to: '/providers', label: 'Providers', icon: Building2 },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#0E7C86" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="#fff" strokeWidth="2.5" />
        <circle cx="16" cy="16" r="2" fill="#fff" />
      </svg>
      <span className="text-base font-semibold tracking-tight">Modexa</span>
    </Link>
  );
}

function NavLinks() {
  const { selectedIds } = useComparison();

  return (
    <nav aria-label="Main" className="space-y-1">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-accent-50 text-accent-700' : 'text-muted hover:bg-canvas hover:text-ink'
            }`
          }
        >
          <item.icon size={18} aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
          {item.to === '/compare' && selectedIds.length > 0 && (
            <span className="rounded bg-accent-600 px-1.5 text-xs font-semibold text-white" aria-label={`${selectedIds.length} models selected`}>
              {selectedIds.length}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after moving to another page
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only rounded bg-white px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50">
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-white p-4 lg:flex">
        <div className="px-2 pb-6 pt-2">
          <Logo />
        </div>
        <NavLinks />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button
          type="button"
          className="btn btn-secondary px-2.5"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between px-2 pb-6 pt-2">
              <Logo />
              <button type="button" className="btn btn-secondary px-2.5" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <NavLinks />
          </div>
        </div>
      )}

      <main id="main" className="lg:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
