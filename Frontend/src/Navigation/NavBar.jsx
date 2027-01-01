import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, isAdmin, logout } from '../api';
import {
  BrandMark,
  IconBell,
  IconBox,
  IconChevronRight,
  IconGrid,
  IconLogout,
  IconMenu,
  IconSearch,
  IconShield,
  IconSwap,
  IconTag,
  IconUsers,
  IconX,
} from '../Elements/Icons';

const ROUTE_LABELS = {
  '/': 'Vue d’ensemble',
  '/produits': 'Produits',
  '/categories': 'Catégories',
  '/fournisseurs': 'Fournisseurs',
  '/mouvements': 'Mouvements',
  '/admin/utilisateurs': 'Utilisateurs',
};

export default function AppShell({ user, onLogout, children }) {
  const admin = isAdmin(user);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  const links = [
    { to: '/', label: 'Vue d’ensemble', end: true, Icon: IconGrid },
    { to: '/produits', label: 'Produits', Icon: IconBox },
    { to: '/mouvements', label: 'Mouvements', Icon: IconSwap },
    { to: '/categories', label: 'Catégories', Icon: IconTag },
    { to: '/fournisseurs', label: 'Fournisseurs', Icon: IconUsers },
  ];

  const adminLinks = admin
    ? [{ to: '/admin/utilisateurs', label: 'Utilisateurs', Icon: IconShield }]
    : [];

  useEffect(() => {
    let active = true;
    api('/produits')
      .then((list) => {
        if (active && Array.isArray(list)) {
          setAlertCount(list.filter((p) => p.alerte).length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function handleLogout() {
    await logout();
    onLogout();
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/produits?q=${encodeURIComponent(q)}` : '/produits');
  }

  const currentLabel = ROUTE_LABELS[location.pathname] || 'Vue d’ensemble';
  const initials = (user.nom || 'U')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#191817] text-[#cfc9c0]">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 pt-6 pb-6">
        <NavLink to="/" className="flex items-center gap-3">
          <BrandMark />
          <div className="leading-tight">
            <p className="text-[17px] font-bold tracking-tight text-white">Sillage</p>
            <p className="text-[11px] font-medium text-[#8d877f]">Gestion de stock</p>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#8d877f] hover:bg-[#2a2623] hover:text-white lg:hidden"
          aria-label="Fermer le menu"
        >
          <IconX className="h-4 w-4" />
        </button>
      </div>

      {/* Nav sections */}
      <div className="flex-1 overflow-y-auto px-3">
        <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#6d6861]">
          Espace de travail
        </p>
        <nav className="space-y-1" aria-label="Navigation principale">
          {links.map(({ to, label, end, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition ${
                  isActive
                    ? 'bg-[#2c2521] text-white shadow-[inset_0_0_0_1px_rgba(240,128,87,0.18)]'
                    : 'text-[#aba49a] hover:bg-[#24211e] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-[17px] w-[17px] shrink-0 ${isActive ? 'text-[#f08057]' : 'text-[#878179] group-hover:text-[#d6d0c7]'}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {adminLinks.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#6d6861]">
              Administration
            </p>
            <nav className="space-y-1" aria-label="Navigation administration">
              {adminLinks.map(({ to, label, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition ${
                      isActive
                        ? 'bg-[#2c2521] text-white shadow-[inset_0_0_0_1px_rgba(240,128,87,0.18)]'
                        : 'text-[#aba49a] hover:bg-[#24211e] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`h-[17px] w-[17px] shrink-0 ${isActive ? 'text-[#f08057]' : 'text-[#878179] group-hover:text-[#d6d0c7]'}`} />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Footer user / warehouse card */}
      <div className="border-t border-white/[0.06] px-3 py-4">
        <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6d6861]">
          <span>{admin ? 'Rôle / Admin' : 'Rôle / Staff'}</span>
          <span>FR</span>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#23211f] px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#342a24] font-mono text-xs font-semibold text-[#f08057]">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{user.nom}</p>
            <p className="truncate text-[11px] text-[#8d877f]">
              {admin ? 'Administrateur' : 'Employé'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-[#aba49a] transition hover:bg-[#2a2420] hover:text-[#f08057]"
        >
          <IconLogout className="h-3.5 w-3.5" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f1ec] lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[236px]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#191817]/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[250px] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-[236px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#e5e0d7] bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-[#4e4b45] hover:bg-[#efebe4] lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <IconMenu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5 text-[13px]">
              <Link to="/" className="text-[#78736b] transition hover:text-[#1e1d1b]">
                Gestion de stock
              </Link>
              <IconChevronRight className="h-3.5 w-3.5 text-[#b5aea2]" />
              <span className="font-semibold text-[#1e1d1b]">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9a9389]" />
              <input
                ref={searchRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un produit..."
                className="h-9 w-60 rounded-lg border border-[#e2dcd2] bg-[#f6f3ee] pl-8.5 pr-12 text-[13px] text-[#1e1d1b] placeholder-[#9a9389] transition focus:border-[#c44f2c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#f08057]/20"
              />
              <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#ddd6ca] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#8d877f]">
                ⌘K
              </kbd>
            </form>

            <Link
              to={alertCount > 0 ? '/produits?alertes=1' : '/produits'}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e2dcd2] bg-white text-[#4e4b45] transition hover:border-[#cfc7ba] hover:bg-[#f7f4ef]"
              title={alertCount > 0 ? `${alertCount} alerte(s) de stock` : 'Aucune alerte'}
              aria-label="Alertes de stock"
            >
              <IconBell className="h-4 w-4" />
              {alertCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e0522b] ring-2 ring-white" />
              )}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-6 lg:px-7">
          {children}
        </main>
      </div>
    </div>
  );
}
